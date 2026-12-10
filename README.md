# YouTube Script Master AI — Sellable White-Label SaaS Template

A full-stack, white-label AI YouTube Script Studio built with React, TypeScript, Tailwind CSS, Express, and the official `@google/genai` SDK.

Designed as a clean, self-hosted template so every buyer or creator deploys their own copy on their own domain and uses their own Google Gemini API key—with zero shared API billing and zero frontend secret exposure.

---

## Included Features (All 20 Modules)

1. YouTube Shorts Script Generator (30–60s vertical pacing)
2. Long Video Script Generator (8–20 min retention arcs)
3. English, Hindi (Devanagari), and Hinglish (Roman) language support
4. Motivational Script Generator
5. Gaming Script Generator
6. Facts & Mystery Script Generator
7. Horror Story Generator
8. Emotional Story Generator
9. Funny & Comedy Script Generator
10. Educational & Explainer Script Generator
11. Business & Money Mindset Script Generator
12. Faceless Video Script Generator
13. Powerful Hook Generator (primary hook + 3 A/B alternatives)
14. Dialogue Generator (speaker lines + delivery cues)
15. Voiceover Script Generator (clean teleprompter-ready narration)
16. SEO Title Generator (5 high-CTR title concepts)
17. YouTube Description Generator (summary + timestamps)
18. Hashtag Generator
19. Thumbnail Text Generator (2–4 word overlay concepts)
20. Scene-by-Scene Video Breakdown (timecodes, visuals, SFX, on-screen text, spoken lines)

### Built-in Script Tools
- Copy full script or individual sections
- Download production script as `.txt`
- Regenerate, Improve, Shorten, and Expand via Gemini
- Save scripts to local browser library & Clear workspace

### Included Pages
- Home (`/`)
- Script Generator (`/#/generator`)
- Shorts Generator (`/#/shorts`)
- Long Video Generator (`/#/long-video`)
- Story Generator (`/#/story`)
- API & White-Label Settings (`/#/settings`)
- About (`/#/about`)
- Contact (`/#/contact`)
- Privacy Policy (`/#/privacy`)
- Terms & Conditions (`/#/terms`)

---

## Local Installation

Prerequisites: **Node.js 22+** and **npm**.

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment example file
cp .env.example .env

# 3. Add your Gemini API key in .env (optional—can also be configured in the Settings UI)
# GEMINI_API_KEY=your_gemini_api_key_here

# 4. Start the development server (Express + Vite on port 3000)
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Gemini API Setup Instructions

Each buyer/owner connects their own Google Gemini API key:

1. Visit **Google AI Studio** (`https://aistudio.google.com/apikey`) and create an API key under your own Google account.
2. Choose either setup method:
   - **Recommended for Production Hosting**: Set `GEMINI_API_KEY` in your hosting provider's Environment Variables (or `.env` on your server).
   - **Runtime Owner Settings UI**: Open **Settings** (`/#/settings`) in the app, paste your Gemini API key, click **Test API Connection** to verify connectivity, and click **Save API Settings**. You can also click **Reset API Key** anytime to clear the active session key.
3. Security model:
   - API keys are never embedded in client-side React bundles (`VITE_*`), never stored in browser `localStorage`, and never logged or returned in API responses.
   - All `@google/genai` SDK calls execute exclusively on the Express backend (`server/geminiService.ts`).
   - If no key is configured, the backend returns an `API_KEY_MISSING` response and the UI displays a setup prompt.

---

## White-Label Customization

Buyers can rebrand the entire site in two ways:

1. **Live Preview in Settings (`/#/settings`)**:
   - Edit **Custom Website Name**, **Tagline**, **Monogram Logo Text**, **Custom Logo URL**, **Brand Accent Color**, and **Support Email**.
   - Click **Export Brand Config JSON** to copy your customized configuration.
2. **Permanent Source Defaults**:
   - Paste your exported configuration into `src/config/brandDefaults.ts` (`DEFAULT_BRAND_CONFIG`) before building and deploying.

---

## Production Build & Deployment

You can deploy this Node.js + Express full-stack app to Render, Railway, Fly.io, DigitalOcean App Platform, or any VPS with Node 22+:

```bash
# 1. Build the frontend assets into dist/
npm run build

# 2. Start the production Express server
NODE_ENV=production npm start
```

Set these environment variables on your hosting dashboard:
- `NODE_ENV=production`
- `PORT=3000` (or the port injected by your host)
- `GEMINI_API_KEY=your_own_gemini_api_key`
- `APP_URL=https://your-custom-domain.com`

Connect your custom domain in your hosting provider's DNS dashboard.
