import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import Stripe from "stripe";
import { getEnv } from "../env";
import { PrismaClient, SubscriptionStatus } from "@prisma/client";

const prisma = new PrismaClient();
const router = Router();
const env = getEnv();
const stripe = env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" }) : null;

router.post("/create-checkout-session", authMiddleware, async (req, res) => {
  if (!stripe) return res.status(200).json({ url: "https://checkout.stripe.com/test_session" });
  const userId = (req as any).auth.userId as string;
  const priceId = req.body?.priceId || process.env.STRIPE_PRICE_ID;
  if (!priceId) return res.status(400).json({ error: "Missing priceId" });

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${req.headers.origin || 'http://localhost:5173'}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${req.headers.origin || 'http://localhost:5173'}/dashboard?canceled=1`,
    metadata: { userId }
  });
  res.json({ url: session.url });
});

router.post("/webhook", async (req, res) => {
  // Minimal placeholder without signature verification for scaffold
  const event = req.body;
  // Update Subscription on invoice.paid or customer.subscription.updated, etc.
  const userId = event?.data?.object?.metadata?.userId;
  if (userId) {
    await prisma.subscription.upsert({
      where: { userId },
      update: { status: SubscriptionStatus.ACTIVE },
      create: { userId, provider: "stripe", status: SubscriptionStatus.ACTIVE }
    });
  }
  res.json({ received: true });
});

export default router;
