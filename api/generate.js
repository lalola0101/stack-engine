// /api/generate.js — Vercel Serverless Function
// This keeps your Anthropic API key on the server, never exposed to the browser.
//
// SETUP:
// 1. In your Vercel dashboard, go to Settings → Environment Variables
// 2. Add: ANTHROPIC_API_KEY = sk-ant-xxxxx (your key)
// 3. Deploy. Done.

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY not configured" });
  }

  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Missing or invalid prompt" });
    }

    // Rate limiting: basic protection (enhance with Redis/Upstash in production)
    // For now, Vercel's built-in limits provide some protection

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic API error:", response.status, errText);
      return res.status(502).json({ error: "AI service error", status: response.status });
    }

    const data = await response.json();
    const text = data.content?.map((c) => c.text || "").join("") || "";

    return res.status(200).json({ text });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
