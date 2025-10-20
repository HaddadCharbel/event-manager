import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { getEnv } from "../env";

const prisma = new PrismaClient();
const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(1),
  age: z.number().int().min(10).max(120),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  heightCm: z.number().int().min(100).max(250),
  weightKg: z.number().min(20).max(400),
  goal: z.enum(["LOSE_WEIGHT", "GAIN_WEIGHT", "GAIN_MUSCLE", "MAINTAIN"]),
  activityLevel: z.enum(["SEDENTARY", "LIGHT", "MODERATE", "ACTIVE"]),
  wakeTime: z.string(),
  sleepTime: z.string(),
  drinksCoffee: z.boolean(),
  drinksAlcohol: z.boolean(),
  alcoholGlassesPerDay: z.number().int().min(0).max(10).optional(),
  exercises: z.boolean(),
  exercisePerWeek: z.number().int().min(0).max(14).optional(),
  dietaryPreferences: z.string().optional()
});

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const data = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return res.status(409).json({ error: "Email already in use" });
  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      profile: {
        create: {
          fullName: data.fullName,
          age: data.age,
          gender: data.gender as any,
          heightCm: data.heightCm,
          weightKg: data.weightKg,
          goal: data.goal as any,
          activityLevel: data.activityLevel as any,
          wakeTime: data.wakeTime,
          sleepTime: data.sleepTime,
          drinksCoffee: data.drinksCoffee,
          drinksAlcohol: data.drinksAlcohol,
          alcoholGlassesPerDay: data.alcoholGlassesPerDay ?? 0,
          exercises: data.exercises,
          exercisePerWeek: data.exercisePerWeek ?? 0,
          dietaryPreferences: data.dietaryPreferences
        }
      }
    }
  });
  const env = getEnv();
  const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
});

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const env = getEnv();
  const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
});

export default router;
