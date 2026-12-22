// Vercel serverless function: keeps the OpenRouter key on the server.
// Set OPENROUTER_API_KEY in Vercel -> Settings -> Environment Variables.
// Uses the OpenRouter free router so a retired free model does not break the app.

const DEFAULT_MODEL = "openrouter/free";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method not allowed" } });
  }

  const key = process.env.OPENROUTER_API_KEY;
  if (!key) {
    return res.status(500).json({ error: { message: "Server configuration error." } });
  }

  const body = req.body || {};
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: { message: "Missing messages." } });
  }

  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`,
        "HTTP-Referer": req.headers.origin || "https://lawbuddy.vercel.app",
        "X-Title": "LawBuddy SA"
      },
      body: JSON.stringify({
        models: ["nvidia/nemotron-3.5-lightning:free", DEFAULT_MODEL],
        max_tokens: 4000,
        reasoning: { effort: "none" },
        messages
      })
    });

    const data = await r.json().catch(() => ({}));
    console.log('AI reply:', data.model, data.choices?.[0]?.finish_reason, data.choices?.[0]?.message?.content?.length, data.error?.message);
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(502).json({ error: { message: "Could not reach the AI service. Please try again." } });
  }
};

