import { z } from "zod";

const envSchema = z.object({
  PORT: z.string().default("4000"),
  NODE_ENV: z.string().default("development"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(10),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  VISION_API_KEY: z.string().optional(),
  FCM_SERVER_KEY: z.string().optional(),
  WHATSAPP_API_TOKEN: z.string().optional()
});

export function getEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    // Only show the first error for brevity
    const first = parsed.error.errors[0];
    throw new Error(`Invalid env: ${first.path.join(".")}: ${first.message}`);
  }
  return parsed.data;
}
