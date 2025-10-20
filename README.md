# AI Dietitian & Fitness Planner (Monorepo)

Subscription-based AI web and mobile app that generates personalized 2‑month nutrition and fitness schedules with smart reminders, camera meal scanning, calorie deduction, water tracking, and Stripe-based subscriptions.

## Stack
- Frontend (Web): React + Vite + TypeScript
- Mobile: Flutter (scaffold)
- Backend: Node.js + Express + TypeScript
- DB: PostgreSQL (Docker)
- ORM: Prisma
- Notifications: FCM/WhatsApp (stubs with provider abstraction)
- Payments: Stripe (stubs)

## Quickstart
1. Start Postgres:
```bash
docker compose up -d
```
2. Install deps and generate Prisma client:
```bash
npm install
npm run prisma:generate
```
3. Apply DB migrations (after first run, when available):
```bash
npm run prisma:migrate
```
4. Start dev (backend + web):
```bash
npm run dev
```

## Environment
- Backend env lives in `apps/backend/.env`. See `apps/backend/.env.example`.

## Packages/Apps
- `apps/backend`: Express API, Prisma, plan generator, schedulers, stubs
- `apps/web`: React web app for onboarding, dashboard, plan, camera upload
- `apps/mobile`: Flutter scaffold (optional during early development)

## Notes
- Images are stored only when user consents.
- All health data should be handled per GDPR and encrypted at rest.
- Notifications, computer vision, and Stripe are abstracted behind providers for easy swapping.
