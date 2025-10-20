import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware } from "../middleware/auth";
import { DummyVisionProvider } from "../services/visionProvider";

const prisma = new PrismaClient();
const router = Router();

router.post("/", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  // Expect { imageUrl?: string, imageBase64?: string }
  const { imageUrl } = req.body ?? {};

  const scan = await prisma.mealScan.create({ data: { userId, imageUrl } });
  const vision = new DummyVisionProvider();
  const items = await vision.detectFromImage({ imageUrl });
  for (const it of items) {
    await prisma.mealScanItem.create({ data: { scanId: scan.id, label: it.label, calories: it.calories, confidence: it.confidence } });
  }

  res.json({ scanId: scan.id, items });
});

router.post("/:scanId/confirm", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const { scanId } = req.params;
  const { accept, overrides } = req.body ?? {};
  const scan = await prisma.mealScan.findFirst({ where: { id: scanId, userId } });
  if (!scan) return res.status(404).json({ error: "Scan not found" });

  if (!accept) return res.json({ ok: true, accepted: false });

  const items = await prisma.mealScanItem.findMany({ where: { scanId } });
  const merged = items.map((i) => ({ ...i, calories: overrides?.[i.id]?.calories ?? i.calories }));
  const total = merged.reduce((s, i) => s + i.calories, 0);

  await prisma.mealScan.update({ where: { id: scanId }, data: { accepted: true } });

  // Create an ad-hoc PlanItem to deduct calories immediately
  const today = new Date(new Date().toDateString());
  const day = await prisma.planDay.findFirst({ where: { userId, date: today } });
  await prisma.planItem.create({
    data: {
      userId,
      planDayId: day?.id,
      type: "SNACK_MID_MORNING",
      title: "Scanned meal",
      time: new Date().toTimeString().slice(0,5),
      calories: Math.round(total),
      status: "DONE"
    }
  });

  res.json({ ok: true, accepted: true, totalCalories: Math.round(total) });
});

export default router;
