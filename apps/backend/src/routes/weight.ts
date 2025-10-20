import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

router.get("/logs", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const days = Number(req.query.days ?? 30);
  const since = new Date(new Date().toDateString());
  since.setDate(since.getDate() - days);
  const logs = await prisma.weightLog.findMany({ where: { userId, date: { gte: since } }, orderBy: { date: "asc" } });
  res.json({ logs });
});

router.post("/log", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const dateStr = (req.body?.date as string) ?? new Date().toISOString().slice(0,10);
  const weightKg = Number(req.body?.weightKg);
  if (!weightKg || weightKg <= 0) return res.status(400).json({ error: "Invalid weightKg" });
  const date = new Date(dateStr);
  const log = await prisma.weightLog.upsert({
    where: { userId_date: { userId, date } },
    update: { weightKg },
    create: { userId, date, weightKg }
  });
  res.json({ ok: true, log });
});

export default router;
