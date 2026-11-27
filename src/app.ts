import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "node:path";
import apiRouter from "./routes";
import shareRouter from "./routes/share.routes";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler";
import { clientOrigins, env, isProd } from "./config/env";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  const allowedOrigins = [
    "http://localhost:5173",
    "https://snapfolio.arenzalabs.in",
  ];

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );
  app.use(
    helmet({
      // Disable CSP here — the API serves JSON + local dev images, not HTML;
      // the frontend (a separate app) owns its own CSP.
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  // app.use(
  //   cors({
  //     origin(origin, callback) {
  //       // Allow same-origin/non-browser requests (no Origin header) and any configured client origin.
  //       if (!origin || clientOrigins.includes(origin)) return callback(null, true);
  //       // In dev, Vite may bump to another port (5174, …) if 5173 is taken — allow any localhost port.
  //       if (!isProd && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return callback(null, true);
  //       // Reject without throwing: omit CORS headers so the browser blocks it, instead of a 500 + stack trace.
  //       callback(null, false);
  //     },
  //     credentials: true,
  //   })
  // );

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(cookieParser());

  // Local-storage-driver images (dev fallback only — production should use Cloudinary).
  if (env.STORAGE_DRIVER === "local") {
    app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));
  }

  app.use("/api", apiRouter);
  // Link-preview pages for shared portfolios (Open Graph), forwarding to the app.
  app.use("/s", shareRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
