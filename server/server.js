import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import prisma from "./src/config/database.js";
import authRoutes from "./src/auth/auth_routes.js";
import eventRoutes from "./src/event/event_routes.js";
import landingPageRoutes from "./src/landing_page/landing_page_routes.js";
import { errorHandler } from "./src/middleware/error_handler.js";
import registerationFieldRoutes from "./src/registeration_field/registeration_field_routes.js";
import ticketCategoryRoutes from "./src/ticket_category/ticket_category_routes.js";
import publicEventRoutes from "./src/public_event/public_event_routes.js";
import registrationRoutes from "./src/registeration/registeration_routes.js";

import dashboardRoutes from "./src/daskboard/dashboard_routes.js";
import uploadRoutes from "./src/uploads/uploads_routes.js";
const app = express();
const apiRouter = express.Router();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());
app.use("/api/v1", apiRouter);
apiRouter.use("/auth", authRoutes);
apiRouter.use("/events", eventRoutes);
apiRouter.use("/", ticketCategoryRoutes);
apiRouter.use("/", landingPageRoutes);
apiRouter.use("/", registerationFieldRoutes);
apiRouter.use("/dashboard", dashboardRoutes);
apiRouter.use("/uploads", uploadRoutes);

// Public routes
apiRouter.use("/public/events", publicEventRoutes);
apiRouter.use("/", registrationRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to Gatherly");
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function StartServer() {
  try {
    // Test database connection
    await prisma.$connect();

    console.log("Database connected successfully");

    // Start Express server
    app.listen(PORT, () => {
      console.log(`Gatherly API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

StartServer();
