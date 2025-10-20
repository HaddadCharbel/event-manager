import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

router.get("/", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const dateStr = (req.query.date as string) || new Date().toISOString().slice(0,10);
  const date = new Date(dateStr);
  const cd = await prisma.cheatDay.findFirst({ where: { userId, date } });
  res.json({ date, active: cd?.active ?? false });
});

router.post("/toggle", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const { date: d, active } = req.body ?? {};
  const date = new Date((d as string) || new Date().toISOString().slice(0,10));
  const existing = await prisma.cheatDay.findFirst({ where: { userId, date } });
  if (existing) {
    const upd = await prisma.cheatDay.update({ where: { id: existing.id }, data: { active: !!active } });
    return res.json({ ok: true, cheatDay: upd });
  } else {
    const created = await prisma.cheatDay.create({ data: { userId, date, active: !!active } });
    return res.json({ ok: true, cheatDay: created });
  }
});

export default router;
