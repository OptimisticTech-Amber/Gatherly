
import { Router } from "express";

import {
  register,
  login,
  refresh,
  logout,
  getCurrentOrganization,
  updateCurrentOrganization,
} from "./auth_controller.js";
import { Authenticate } from "../middleware/authenticate_middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", Authenticate, getCurrentOrganization);
router.patch("/me", Authenticate, updateCurrentOrganization);

export default router;
