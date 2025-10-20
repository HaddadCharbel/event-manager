import { PrismaClient, PlanItemType } from "@prisma/client";

const prisma = new PrismaClient();

function timeAdd(base: string, mins: number): string {
  const [h, m] = base.split(":").map(Number);
  const date = new Date(0, 0, 0, h, m + mins, 0, 0);
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function minTime(a: string, b: string): string {
  return a < b ? a : b; // lexicographical works for HH:mm
}

export async function generatePlanForNext60Days(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { profile: true } });
  if (!user || !user.profile) throw new Error("Profile not found");
  const profile = user.profile;

  // Simple calorie target estimation (Mifflin-St Jeor approximation; simplified)
  const bmr = profile.gender === "MALE"
    ? 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + 5
    : 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age - 161;
  const activityFactor = { SEDENTARY: 1.2, LIGHT: 1.375, MODERATE: 1.55, ACTIVE: 1.725 }[profile.activityLevel];
  let target = Math.round(bmr * activityFactor);
  if (profile.goal === "LOSE_WEIGHT") target -= 500;
  if (profile.goal === "GAIN_WEIGHT" || profile.goal === "GAIN_MUSCLE") target += 300;
  if (target < 1200) target = 1200;

  const today = new Date();
  const itemsPerDay = (date: Date) => {
    const morning = profile.wakeTime;
    const breakfast = timeAdd(morning, 60);
    const coffee = profile.drinksCoffee ? timeAdd(morning, 30) : null;
    const snack1 = timeAdd(breakfast, 150);
    const lunch = timeAdd(morning, 300);
    const snack2 = timeAdd(lunch, 180);
    // Dinner must be before 20:00 per requirements
    const dinnerCandidate = timeAdd(profile.sleepTime, -240); // about 4h before sleep
    const dinner = minTime(dinnerCandidate, "20:00");

    const calories = {
      breakfast: Math.round(target * 0.25),
      snack1: Math.round(target * 0.10),
      lunch: Math.round(target * 0.35),
      snack2: Math.round(target * 0.10),
      dinner: Math.round(target * 0.20),
      coffee: 50
    };

    const waterReminders: string[] = [];
    const totalWater = 8; // can adapt based on weight later
    const interval = Math.floor((16 * 60) / totalWater); // 16h window
    for (let i = 0; i < totalWater; i++) {
      waterReminders.push(timeAdd(morning, i * interval));
    }

    const arr = [
      { type: PlanItemType.MORNING_ROUTINE, title: "Morning routine", time: morning, calories: 0 },
      ...(coffee ? [{ type: PlanItemType.COFFEE, title: "Coffee", time: coffee, calories: calories.coffee }] : []),
      { type: PlanItemType.BREAKFAST, title: "Breakfast", time: breakfast, calories: calories.breakfast },
      { type: PlanItemType.SNACK_MID_MORNING, title: "Snack", time: snack1, calories: calories.snack1 },
      { type: PlanItemType.LUNCH, title: "Lunch", time: lunch, calories: calories.lunch },
      { type: PlanItemType.SNACK_AFTERNOON, title: "Snack", time: snack2, calories: calories.snack2 },
      { type: PlanItemType.DINNER, title: "Dinner (before 8 PM)", time: dinner, calories: calories.dinner },
      { type: PlanItemType.EXERCISE, title: "Exercise", time: timeAdd(morning, 720), calories: 0 },
      ...waterReminders.map((t) => ({ type: PlanItemType.WATER, title: "Drink water", time: t, calories: 0 }))
    ];

    return arr;
  };

  const days: { date: Date; items: ReturnType<typeof itemsPerDay> }[] = [];
  for (let i = 0; i < 60; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    days.push({ date, items: itemsPerDay(date) });
  }

  for (const d of days) {
    await prisma.planDay.upsert({
      where: { userId_date: { userId, date: new Date(d.date.toDateString()) } },
      create: {
        userId,
        date: new Date(d.date.toDateString()),
        calorieTarget: target,
        items: { create: d.items.map((it) => ({
          userId,
          type: it.type,
          title: it.title,
          time: it.time,
          calories: it.calories
        })) }
      },
      update: { calorieTarget: target }
    });
  }

  return { days: 60, calorieTarget: target };
}

export async function getTodayPlan(userId: string) {
  const today = new Date(new Date().toDateString());
  const plan = await prisma.planDay.findFirst({ where: { userId, date: today }, include: { items: true } });
  return plan;
}
