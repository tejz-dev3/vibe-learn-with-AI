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
   - `GEMINI_API_KEY` (from [Google AI Studio](https://aistudio.google.com/))
   - `OPENAI_API_KEY` (from [OpenAI Dashboard](https://platform.openai.com/))

3. **Run Locally:**
   ```bash
   npm run dev
   ```

## 🌐 Deployment (Vercel)

When deploying to Vercel, you **must** configure your environment variables in the Vercel Dashboard:

1. Go to **Settings** > **Environment Variables**.
2. Add your `GEMINI_API_KEY` or `OPENAI_API_KEY`.
3. (Optional) Set `ALLOW_DEMO_CARDS=true` if you want the "Get Started" demo decks to work without an API key in production.
4. Redeploy your project.

## 🛠️ Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS + Glassmorphism
- **Animations:** Framer Motion
- **AI Providers:** Google Gemini 1.5 Flash / OpenAI GPT-4o-mini
- **Validation:** Zod
