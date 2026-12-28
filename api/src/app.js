import express from "express";
import cors from "cors";
import helmet from "helmet";
import contactRouter from "./routes/contact.js";
import { authRouter } from "./auth.js";
import portfolioRouter from "./routes/portfolio.js";
import { notFound, errorHandler } from "./errors.js";
import { metricsMiddleware, metricsHandler } from "./metrics.js";
import { correlationMiddleware } from "./correlation.js";

const app = express();
app.set("trust proxy", 1);
app.use(correlationMiddleware);
app.use(metricsMiddleware);
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN || "http://localhost:3000").split(",") }));
app.use(express.json({ limit: "10kb" }));

app.get("/metrics", metricsHandler);
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "devsecops-api",
    version: process.env.APP_VERSION || "dev",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
// Panne simulée pour démontrer le rollback automatique (désactivée par défaut).
const errorRate = Number(process.env.ERROR_RATE || 0);
app.use("/api", (req, res, next) =>
  Math.random() < errorRate ? res.status(500).json({ error: "panne simulée" }) : next()
);
app.use("/api", portfolioRouter);
app.use("/api/contact", contactRouter);

app.use("/api", authRouter);
app.use(notFound);
app.use(errorHandler);
export default app;
