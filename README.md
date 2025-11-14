# Bowral–Berrima Weekend • AI Chatbot

A minimal Next.js (App Router) chatbot you can deploy to **Vercel**. It knows the weekend itinerary and a small knowledge base about **Bowral** and **Berrima** (cafés, pubs, wineries, vintage/antiques, swimming holes).

## ✨ Features
- Simple chat UI (mobile‑first) with Tailwind
- Edge API route (`/api/chat`) calling OpenAI Chat Completions
- Lightweight built‑in knowledge base (JSON) + system prompt
- No database, no Prisma, no build tools beyond Next/Tailwind

## 🚀 Deploy to Vercel
1. Create a new GitHub repo with these files.
2. In Vercel: **New Project → Import** the repo.
3. Framework Preset: **Next.js** (App Router).
4. Add env var **OPENAI_API_KEY**.
5. Deploy.

### Local dev
```bash
npm i
npm run dev
```
Open http://localhost:3000

## 🔐 Environment
Create `.env.local`:
```
OPENAI_API_KEY=sk-...
```

## 🔧 Customize
- Edit **`lib/knowledge/base.json`** to add places and tips.
- Edit **`lib/prompt.ts`** to change tone/rules.
- Model is set to `gpt-4o-mini` by default; adjust in `app/api/chat/route.ts`.

---

Built to be tiny and reliable on Vercel. Enjoy your Highlands weekend! 🥂
