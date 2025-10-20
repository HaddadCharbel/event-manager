import { Router } from "express";
import { PrismaClient, PlanItemType } from "@prisma/client";
import { authMiddleware } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

router.get("/daily", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const today = new Date(new Date().toDateString());
  const day = await prisma.planDay.findFirst({ where: { userId, date: today } });
  const items = await prisma.planItem.findMany({ where: { userId, planDay: { date: today } } });

  const consumed = items
    .filter((i) => i.status === "DONE" && i.type !== PlanItemType.WATER && i.type !== PlanItemType.EXERCISE && i.type !== PlanItemType.MORNING_ROUTINE)
    .reduce((sum, i) => sum + i.calories, 0);
  const cheat = await prisma.cheatDay.findFirst({ where: { userId, date: today, active: true } });
  const effectiveConsumed = cheat ? 0 : consumed;
  const waterDone = items.filter((i) => i.type === PlanItemType.WATER && i.status === "DONE").length;
  const waterTotal = items.filter((i) => i.type === PlanItemType.WATER).length || 8;

  res.json({
    date: today,
    calorieTarget: day?.calorieTarget ?? 0,
    consumed: effectiveConsumed,
    remaining: Math.max(0, (day?.calorieTarget ?? 0) - effectiveConsumed),
    water: { done: waterDone, total: waterTotal },
    cheatDay: !!cheat
  });
});

export default router;
