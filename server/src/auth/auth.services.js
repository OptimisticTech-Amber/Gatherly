import crypto from "crypto";
import prisma from "../config/database.js";
import { ComparePassword, HashPassword } from "../lib/bcrypt.js";
import {
  CreateSession,
  GenerateAccessToken,
  HashRefreshToken,
  REFRESH_TOKEN_DAYS,
} from "../lib/jwt.js";

class AuthError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function refreshSession(oldToken) {
  const oldHash = HashRefreshToken(oldToken);

  const newRefreshToken = crypto.randomBytes(64).toString("hex");
  const newHash = HashRefreshToken(newRefreshToken);

  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
  );

  const organization = await prisma.$transaction(async (tx) => {
    const session = await tx.session.findUnique({
      where: {
        tokenHash: oldHash,
      },
      include: {
        organization: true,
      },
    });

    if (!session || session.expiresAt <= new Date()) {
      throw new AuthError("Invalid or expired refresh token", 401);
    }

    await tx.session.delete({
      where: {
        id: session.id,
      },
    });

    await tx.session.create({
      data: {
        organizationId: session.organizationId,
        tokenHash: newHash,
        expiresAt,
      },
    });

    return session.organization;
  });

  return {
    accessToken: GenerateAccessToken(organization),
    refreshToken: newRefreshToken,
  };
}

export const registerOrganization = async (data) => {
  if (!data) {
    throw new AuthError("Registration data is missing", 400);
  }
  const existingOrganization = await prisma.organization.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingOrganization) {
    throw new AuthError("An account with this email already exists", 409);
  }
  const passwordHash = await HashPassword(data.password);
  const organization = await prisma.organization.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
    },
  });

  const refreshToken = await CreateSession(organization.id);
  const accessToken = GenerateAccessToken(organization);

  return {
    organization,
    accessToken,
    refreshToken,
  };
};

export const loginOrganization = async (data) => {
  if (!data) {
    throw new AuthError("Credentials are missing", 400);
  }

  const organization = await prisma.organization.findUnique({
    where: {
      email: data.email,
    },
  });

  if (!organization) {
    throw new AuthError("Invalid email or password", 401);
  }

  const isPasswordValid = await ComparePassword(
    data.password,
    organization.passwordHash,
  );

  if (!isPasswordValid) {
    throw new AuthError("Invalid email or password", 401);
  }

  const refreshToken = await CreateSession(organization.id);
  const accessToken = GenerateAccessToken(organization);

  return {
    organization: {
      id: organization.id,
      name: organization.name,
      email: organization.email,
      phone: organization.phone,
    },
    accessToken,
    refreshToken,
  };
};

export async function updateOrganizationProfile(organizationId, data) {
  return prisma.organization.update({
    where: {
      id: organizationId,
    },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      logo: true,
      description: true,
      createdAt: true,
    },
  });
}

// Logout
export async function logoutSession(token) {
  await prisma.session.deleteMany({
    where: {
      tokenHash: HashRefreshToken(token),
    },
  });
}
