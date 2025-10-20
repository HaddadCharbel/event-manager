import cron from "node-cron";
import { PrismaClient, PlanItemStatus, PlanItemType } from "@prisma/client";
import { sendNotification } from "./services/notificationProvider";

const prisma = new PrismaClient();

function nowTime(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

// Every minute: send reminders for scheduled items at current minute
cron.schedule("* * * * *", async () => {
  const time = nowTime();
  const today = new Date(new Date().toDateString());
  const due = await prisma.planItem.findMany({
    where: {
      time,
      status: PlanItemStatus.SCHEDULED,
      planDay: { date: today }
    }
  });
  for (const item of due) {
    const emoji = item.type === PlanItemType.COFFEE ? "☕" : item.type === PlanItemType.WATER ? "💧" : item.type === PlanItemType.BREAKFAST ? "🍳" : item.type === PlanItemType.LUNCH ? "🥗" : item.type === PlanItemType.DINNER ? "🍽️" : item.type === PlanItemType.EXERCISE ? "🏃" : "⏰";
    await sendNotification(item.userId, `${emoji} Did you ${item.title.toLowerCase()}?`);
  }
});

// 21:00 daily summary
cron.schedule("0 21 * * *", async () => {
  const today = new Date(new Date().toDateString());
  const days = await prisma.planDay.findMany({ where: { date: today } });
  for (const day of days) {
    const items = await prisma.planItem.findMany({ where: { planDayId: day.id } });
    const consumed = items.filter(i => i.status === "DONE" && ![PlanItemType.WATER, PlanItemType.EXERCISE, PlanItemType.MORNING_ROUTINE].includes(i.type)).reduce((s,i)=>s+i.calories, 0);
    const waterDone = items.filter(i => i.type === PlanItemType.WATER && i.status === PlanItemStatus.DONE).length;
    await sendNotification(day.userId, `Daily summary: ${consumed}/${day.calorieTarget} kcal, Water ${waterDone}/${items.filter(i=>i.type===PlanItemType.WATER).length || 8}`);
  }
});

// 02:00 adaptive adjustments for tomorrow based on recent patterns
cron.schedule("0 2 * * *", async () => {
  const users = await prisma.user.findMany({ select: { id: true } });
  for (const u of users) {
    const start = new Date(new Date().toDateString());
    start.setDate(start.getDate() - 5);
    const recent = await prisma.planItem.findMany({ where: { userId: u.id, planDay: { date: { gte: start } } } });

    const water = recent.filter(i => i.type === PlanItemType.WATER);
    const waterDone = water.filter(i => i.status === PlanItemStatus.DONE).length;
    const waterTotal = water.length || 1;
    const waterRatio = waterDone / waterTotal;

    const breakfast = recent.filter(i => i.type === PlanItemType.BREAKFAST);
    const breakfastSkipped = breakfast.filter(i => i.status === PlanItemStatus.SKIPPED).length;
    const breakfastTotal = breakfast.length || 1;
    const breakfastSkipRatio = breakfastSkipped / breakfastTotal;

    // Prepare tomorrow
    const tomorrow = new Date(new Date().toDateString());
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = await prisma.planDay.findFirst({ where: { userId: u.id, date: tomorrow }, include: { items: true } });
    if (!day) continue;

    if (waterRatio < 0.5) {
      // Add 2 more water reminders evenly across the day
      const existing = day.items.filter(i => i.type === PlanItemType.WATER).map(i => i.time).sort();
      const addTimes = ["10:15", "16:45"]; // simple heuristic
      for (const t of addTimes) {
        if (!existing.includes(t)) {
          await prisma.planItem.create({ data: { userId: u.id, planDayId: day.id, type: PlanItemType.WATER, title: "Drink water", time: t, calories: 0 } });
        }
      }
    }

    if (breakfastSkipRatio > 0.5) {
      // Reduce breakfast calories by 20%
      const b = day.items.find(i => i.type === PlanItemType.BREAKFAST);
      if (b) await prisma.planItem.update({ where: { id: b.id }, data: { calories: Math.max(0, Math.round(b.calories * 0.8)) } });
    }
  }
});
