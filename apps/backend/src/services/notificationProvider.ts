import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function sendNotification(userId: string, message: string) {
  const tokens = await prisma.notificationToken.findMany({ where: { userId } });
  // Stub: In real use, send via FCM/WhatsApp providers
  console.log(`Notify ${userId}: ${message} -> tokens: ${tokens.length}`);
}
