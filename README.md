# 🧠 VibeLearn — Gen-Z Micro-Learning App

VibeLearn is a modern, swipe-based micro-learning platform built with Next.js, Framer Motion, and AI (Gemini/OpenAI). 

## 🚀 Getting Started

1. **Clone and Install:**
   ```bash
   npm install
   ```

2. **Environment Setup:**
   Copy `.env.example` to `.env.local` and add your API keys:
   ```bash
   cp .env.example .env.local
   ```
   You need **at least one** of these:
   - `GROQ_API_KEY` (from [Groq Console](https://console.groq.com/keys) — free tier)
   - `GEMINI_API_KEY` (from [Google AI Studio](https://aistudio.google.com/))
   - `OPENAI_API_KEY` (from [OpenAI Dashboard](https://platform.openai.com/))

3. **Run Locally:**
   ```bash
   npm run dev
   ```

## 🌐 Deployment (Vercel or any host)

`.env.local` is **not** uploaded to Git or to your host. Production builds do not see those values, so the API route has no keys until you add them on the server.

1. Open your project on the host (e.g. Vercel **Settings** → **Environment Variables**).
2. Add the same variables you use locally, e.g. `GROQ_API_KEY`, `OPENAI_API_KEY`, and/or `GEMINI_API_KEY` (at least one).
3. Apply them to **Production** (and **Preview** if you want previews to work).
4. **Redeploy** so the new env vars are picked up (a new deployment is required after changing secrets).

(Optional) `ALLOW_DEMO_CARDS=true` lets the app serve demo decks without any AI key in production.

## 🛠️ Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS + Glassmorphism
- **Animations:** Framer Motion
- **AI Providers:** Google Gemini 1.5 Flash / OpenAI GPT-4o-mini
- **Validation:** Zod
