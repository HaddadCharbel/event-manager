import { Router } from "express";
import { PrismaClient, PlanItemStatus, PlanItemType } from "@prisma/client";
import { authMiddleware } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

router.get("/", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const today = new Date(new Date().toDateString());
  const items = await prisma.planItem.findMany({
    where: { userId, planDay: { date: today } },
    orderBy: [{ time: "asc" }]
  });
  res.json(items);
});

router.post("/:id/confirm", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const id = req.params.id;

  const item = await prisma.planItem.findFirst({ where: { id, userId }, include: { planDay: true } });
  if (!item) return res.status(404).json({ error: "Item not found" });

  await prisma.planItem.update({ where: { id }, data: { status: PlanItemStatus.DONE } });

  // If item is coffee or alcohol or meal/snack, calories count against target automatically
  // Water events contribute to water progress; no calorie change required here
  res.json({ ok: true });
});

router.post("/:id/skip", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const id = req.params.id;

  const item = await prisma.planItem.findFirst({ where: { id, userId } });
  if (!item) return res.status(404).json({ error: "Item not found" });

  await prisma.planItem.update({ where: { id }, data: { status: PlanItemStatus.SKIPPED } });
  res.json({ ok: true });
});

router.get("/progress", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const today = new Date(new Date().toDateString());
  const day = await prisma.planDay.findFirst({ where: { userId, date: today } });
  const items = await prisma.planItem.findMany({ where: { userId, planDay: { date: today } } });
  const consumed = items
    .filter((i) => i.status === "DONE" && i.type !== PlanItemType.WATER && i.type !== PlanItemType.EXERCISE && i.type !== PlanItemType.MORNING_ROUTINE)
    .reduce((sum, i) => sum + i.calories, 0);
  const cheat = await prisma.cheatDay.findFirst({ where: { userId, date: today, active: true } });
  const effectiveConsumed = cheat ? 0 : consumed;
  res.json({ target: day?.calorieTarget ?? 0, consumed: effectiveConsumed, remaining: Math.max(0, (day?.calorieTarget ?? 0) - effectiveConsumed), cheatDay: !!cheat });
});

export default router;
