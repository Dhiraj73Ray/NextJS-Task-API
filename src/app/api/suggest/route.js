import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// CORS (allow from anywhere for testing; later restrict to your domain)
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { headers: CORS_HEADERS });
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  return handleSuggest(q);
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const q = body.q || body.input || "";
  return handleSuggest(q);
}

async function handleSuggest(q) {
  const system = `
You are a task generator.
Output STRICT JSON ONLY.
- JSON array of 3–5 items
- Each item: { "title": "...", "description": "..." }
- Do NOT include explanations, text, markdown
- Respond in a single JSON array
`.trim();

  const user = q
    ? `Generate 5 short, practical or fun tasks related to: "${q}".`
    : `Generate 5 random, light-hearted tasks.`;

  const resp = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: system.trim() },
      { role: "user", content: user },
    ],
    temperature: 0.9,
    top_p: 0.95,
    max_completion_tokens: 500,
    frequency_penalty: 0.2,
    presence_penalty: 0.3,
  });

  const raw = resp.choices?.[0]?.message?.content ?? "[]";
  const tasks = safeJsonArray(raw);

  return NextResponse.json({ tasks }, { headers: CORS_HEADERS });
}

// Try to parse strict JSON array; if model adds chatter, extract first [] block.
function safeJsonArray(text) {
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        return Array.isArray(parsed) ? parsed : [];
      } catch {}
    }
    return [];
  }
}
