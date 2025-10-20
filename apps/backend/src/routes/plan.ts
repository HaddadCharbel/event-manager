import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { generatePlanForNext60Days, getTodayPlan } from "../services/planGenerator";

const router = Router();

router.post("/generate", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const result = await generatePlanForNext60Days(userId);
  res.json(result);
});

router.get("/today", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const plan = await getTodayPlan(userId);
  res.json(plan ?? { items: [] });
});

export default router;
