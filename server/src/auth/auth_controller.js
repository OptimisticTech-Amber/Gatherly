import prisma from "../config/database.js";
import {
  registerOrganization,
  loginOrganization,
  refreshSession,
  logoutSession,
  updateOrganizationProfile,
} from "./auth.services.js";

import {
  registerSchema,
  loginSchema,
  updateOrganizationSchema,
} from "./auth_validation.js";

const baseCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/v1/auth",
};

const cookieOptions = {
  ...baseCookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function setRefreshCookie(res, token) {
  res.cookie("refreshToken", token, cookieOptions);
}

function clearRefreshCookie(res) {
  res.clearCookie("refreshToken", baseCookieOptions);
}

function handleAuthError(res, error) {
  if (error.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  throw error;
}

// Register
export async function register(req, res) {
  const validation = registerSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const result = await registerOrganization(validation.data);

    setRefreshCookie(res, result.refreshToken);

    return res.status(201).json({
      success: true,
      message: "Organization registered successfully",
      data: {
        organization: result.organization,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    return handleAuthError(res, error);
  }
}

// Login
export async function login(req, res) {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const result = await loginOrganization(validation.data);

    setRefreshCookie(res, result.refreshToken);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        organization: result.organization,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    return handleAuthError(res, error);
  }
}

// Refresh access token
export async function refresh(req, res) {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Refresh token is missing",
    });
  }

  try {
    const result = await refreshSession(token);

    setRefreshCookie(res, result.refreshToken);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    return handleAuthError(res, error);
  }
}

// Logout
export async function logout(req, res) {
  const token = req.cookies.refreshToken;

  if (token) {
    await logoutSession(token);
  }

  clearRefreshCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
}


export async function getCurrentOrganization(req, res) {
  const organization = await prisma.organization.findUnique({
    where: {
      id: req.user.organizationId,
    },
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

  if (!organization) {
    return res.status(404).json({
      success: false,
      message: "Organization not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: {
      organization,
    },
  });
}

export async function updateCurrentOrganization(req, res) {
  const validation = updateOrganizationSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one field to update",
    });
  }

  try {
    const organization = await updateOrganizationProfile(
      req.user.organizationId,
      validation.data,
    );

    return res.status(200).json({
      success: true,
      message: "Organization profile updated successfully",
      data: {
        organization,
      },
    });
  } catch (error) {
    return handleAuthError(res, error);
  }
}
