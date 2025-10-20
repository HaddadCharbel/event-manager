import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const router = Router();

router.post("/register-token", authMiddleware, async (req, res) => {
  const userId = (req as any).auth.userId as string;
  const { token, platform } = req.body ?? {};
  if (!token || !platform) return res.status(400).json({ error: "token and platform required" });
  await prisma.notificationToken.upsert({
    where: { userId_token: { userId, token } },
    update: { platform },
    create: { userId, token, platform }
  });
  res.json({ ok: true });
});

router.post("/send-test", authMiddleware, async (req, res) => {
  res.json({ ok: true, message: "Test notification sent (stub)" });
});

export default router;
