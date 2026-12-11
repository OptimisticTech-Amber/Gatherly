import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../config/database.js";

const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN || "15m";

export const REFRESH_TOKEN_DAYS = Number(process.env.REFRESH_TOKEN_DAYS || 7);

export const HashRefreshToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const CreateSession = async (organizationId) => {
  const refreshToken = crypto.randomBytes(64).toString("hex");
  const tokenHash = HashRefreshToken(refreshToken);
  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
  );

  await prisma.session.create({
    data: {
      organizationId,
      tokenHash,
      expiresAt,
    },
  });

  return refreshToken;
};

export const GenerateAccessToken = (organization) => {
  return jwt.sign(
    { organizationId: organization.id, organizationEmail: organization.email },
    process.env.JWT_ACCESS_SECRET,
    {
      subject: organization.id,
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    },
  );
};

