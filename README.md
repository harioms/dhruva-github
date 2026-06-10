# Dhruva · The Founder's Dashboard

ध्रुव — the fixed star. Tagglabs founder instrument: goal tree to ₹45 Cr FY27,
opportunity radar, initiative tracker, decision log, and an AI Interrogation
Engine (morning brief + midnight session) powered by the Anthropic API.

## Run locally

```bash
npm install
cp .env.example .env     # paste your Anthropic API key into .env
npm run dev              # http://localhost:5173
```

Without a key the dashboard still works — radar, goals, initiatives, decisions,
alerts — but the AI brief/verdict generation will fail.

## Deploy to GitHub Pages

1. Create a GitHub repo named `dhruva` (the name must match `base` in
   `vite.config.js` and `homepage` in `package.json` — edit both if you use a
   different name).
2. Edit `homepage` in `package.json` → your GitHub username.
3. Push:
   ```bash
   git init && git add -A && git commit -m "Dhruva v1"
   git branch -M main
   git remote add origin git@github.com:YOUR_USERNAME/dhruva.git
   git push -u origin main
   ```
4. Deploy:
   ```bash
   npm run deploy
   ```
   This builds and publishes `dist/` to the `gh-pages` branch.
5. GitHub repo → Settings → Pages → Source: `gh-pages` branch. Your dashboard
   goes live at `https://YOUR_USERNAME.github.io/dhruva/`.

## ⚠️ API key security — read this

GitHub Pages is a **static host**: any key bundled at build time is visible to
anyone who opens the site's source. Acceptable options, in order of safety:

1. **Best — serverless proxy.** Deploy on Vercel/Netlify instead and route the
   Anthropic call through a serverless function that holds the key
   server-side. (Ask Claude for `api/interrogate.js` — it's a 20-line file.)
2. **Acceptable for personal use** — deploy WITHOUT the key in the build
   (leave `.env` empty for `npm run deploy`) and use the AI features only when
   running locally with `npm run dev`.
3. **Risky** — bundle a key with a low monthly spend limit set in the
   Anthropic console, on a private/obscure URL. The key is still extractable.

## Data

State persists in the browser's localStorage under
`dhruva_founder_dashboard_v1` — per-browser, per-device. Clearing site data
resets the dashboard (it will re-run Day-1 intake). Inside Claude artifacts the
same code automatically uses Claude's persistent storage instead.
