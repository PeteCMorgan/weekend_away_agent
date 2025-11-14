import { NextRequest } from "next/server";

export const runtime = "edge";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

// Tiny keyword-based retrieval over the local JSON knowledge base (no external vector DB).
async function loadKB() {
  const res = await fetch(new URL("../../../lib/knowledge/base.json", import.meta.url));
  return res.json();
}

function pickRelevant(kb: any, query: string): string {
  const q = query.toLowerCase();
  const hitPlaces = kb.places
    .filter((p: any) => (p.name + " " + p.town + " " + (p.tags||[]).join(" ") + " " + (p.description||"")).toLowerCase().includes(q));
  const lines: string[] = [];
  if (hitPlaces.length) {
    lines.push("[PLACES]\"); 
    for (const p of hitPlaces.slice(0, 8)) {
      lines.push(`- ${p.name} (${p.town}) · ${p.tags?.join(", ") || ""} — ${p.description}`);
    }
  }
  // Always include brief itinerary + tips for context
  lines.push("[ITINERARY DAY 1]\n" + JSON.stringify(kb.itinerary.day1));
  lines.push("[ITINERARY DAY 2]\n" + JSON.stringify(kb.itinerary.day2));
  lines.push("[TIPS]\n" + kb.tips.join(" | "));
  return lines.join("\n");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages: ChatMessage[] = body?.messages ?? [];
    const userLast = messages.reverse().find(m => m.role === "user")?.content || "";

    const kb = await loadKB();
    const context = pickRelevant(kb, userLast);

    const systemPrompt = (await import("../../../lib/prompt")).SYSTEM_PROMPT;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing OPENAI_API_KEY" }), { status: 500 });
    }

    const payload = {
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "system", content: "\nKNOWLEDGE BASE CONTEXT:\n" + context },
        ...messages.reverse().map(m => ({ role: m.role, content: m.content }))
      ],
      temperature: 0.4
    };

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!r.ok) {
      const errText = await r.text();
      return new Response(JSON.stringify({ error: errText }), { status: 500 });
    }

    const data = await r.json();
    const content = data.choices?.[0]?.message?.content || "";
    return new Response(JSON.stringify({ content }), { headers: { "Content-Type": "application/json" } });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || String(e) }), { status: 500 });
  }
}
