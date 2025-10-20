import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { getEnv } from "./env";
import authRoutes from "./routes/auth";
import userRoutes from "./routes/users";
import planRoutes from "./routes/plan";
import eventRoutes from "./routes/events";
import scanRoutes from "./routes/scan";
import summaryRoutes from "./routes/summary";
import paymentRoutes from "./routes/payments";
import notificationRoutes from "./routes/notifications";
import cheatdayRoutes from "./routes/cheatday";
import weightRoutes from "./routes/weight";
import "./scheduler"; // start cron jobs

dotenv.config();
const env = getEnv();

const app = express();
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "10mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/plan", planRoutes);
app.use("/events", eventRoutes);
app.use("/scan", scanRoutes);
app.use("/summary", summaryRoutes);
app.use("/payments", paymentRoutes);
app.use("/notifications", notificationRoutes);
app.use("/cheatday", cheatdayRoutes);
app.use("/weight", weightRoutes);

app.listen(Number(env.PORT), () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});
