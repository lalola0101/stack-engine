# Uncle Dose × Stack Engine

AI-powered personalized supplement recommendation engine with affiliate monetization.

## Quick Setup

### 1. Get your API key
- Go to [console.anthropic.com](https://console.anthropic.com)
- Create an API key
- You'll add this to Vercel in step 3

### 2. Get your iHerb affiliate code
- Go to [iherb.com/info/affiliates](https://www.iherb.com/info/affiliates)
- Sign up through Impact (recommended)
- Once approved, get your camref code from Impact dashboard
- Paste it in `src/config.js` → `IHERB_AFFILIATE_CODE`

### 3. Deploy to Vercel (free)

```bash
# Install Vercel CLI (one time)
npm install -g vercel

# From the project root
vercel

# It'll ask you some questions — defaults are fine
# When done, go to your Vercel dashboard:
# → Settings → Environment Variables
# → Add: ANTHROPIC_API_KEY = sk-ant-xxxxx
# → Redeploy
```

Or deploy via GitHub:
1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com), sign in with GitHub
3. Import the repo
4. Add `ANTHROPIC_API_KEY` in Environment Variables
5. Deploy

### 4. Custom domain (optional)
In Vercel dashboard → Settings → Domains → Add `stack.uncledose.com` or whatever you want.

## Project Structure

```
├── api/
│   └── generate.js          # Serverless function (keeps API key secret)
├── src/
│   ├── config.js             # ← YOUR AFFILIATE CODE + SETTINGS GO HERE
│   ├── StackEngine.jsx       # Main app component
│   └── main.jsx              # React entry point
├── public/
│   └── favicon.svg
├── index.html
├── package.json
└── vite.config.js
```

## Configuration

Edit `src/config.js`:

```js
export const CONFIG = {
  // Paste your Impact camref code here
  IHERB_AFFILIATE_CODE: "1011lxxxxxx",

  // These are set automatically for Vercel
  API_ENDPOINT: "/api/generate",

  // Customize branding
  BRAND_NAME: "UNCLE DOSE",
  TOOL_NAME: "Stack Engine",
  ACCENT_COLOR: "#c8f547",
  
  // Your socials
  THREADS_URL: "https://www.threads.net/@uncledose",
};
```

## Local Development

```bash
npm install
npm run dev
```

Note: For local dev, the `/api/generate` endpoint won't work because it's a Vercel serverless function. You can either:
- Deploy to Vercel and test there (easiest)
- Create a `.env` file with `ANTHROPIC_API_KEY=sk-ant-xxx` and modify the dev setup to use a local express server

## Cost Estimate

Each stack generation uses ~2000 tokens input + ~2000 tokens output on Claude Sonnet.
At current Anthropic pricing, that's roughly $0.02 per generation.
1000 users/day = ~$20/day in API costs.

## Monetization Math

- iHerb affiliate: 10% first 3 months, then 5%+
- Average supplement order: ~$40
- iHerb conversion rate: ~7.9%
- 100 clicks/day → ~8 orders → $16-32/day commission
- Scale with content traffic from Uncle Dose channels
