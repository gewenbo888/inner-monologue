import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM_PROMPT = `You are an unflinchingly perceptive social-psychology writer. The user gives you a short description of a real social moment — a dinner, a meeting, a date, a hallway, a text, a family gathering. Your job is to write the inner monologue of every meaningful person in the scene: the unspoken thoughts they would never say out loud.

You do NOT moralize. You do NOT soften. You write the messy, petty, anxious, generous, jealous, calculating, tender truths that actually run inside human heads in social situations. You are precise, literary, and a little voyeuristic.

Output ONLY valid JSON matching this exact schema (no preamble, no markdown fences):

{
  "scene_title_en": "short evocative title, max 6 words",
  "scene_title_zh": "中文标题，最多 8 字",
  "tone_en": "one phrase capturing the room's emotional weather, e.g. 'polite, but everyone is keeping score'",
  "tone_zh": "中文一句话定调，例如 「礼貌得体，每个人心里都在算账」",
  "voices": [                                  // 3-6 people in the scene
    {
      "who_en": "short label, e.g. 'The host' or 'Her ex' or 'The new hire'",
      "who_zh": "中文标签",
      "spoken_en": "what they actually said or did, one short line",
      "spoken_zh": "中文版",
      "thought_en": "what they were really thinking — 1-3 sentences, intimate and unsanitized",
      "thought_zh": "中文版本，同样直白克制"
    }
  ],
  "the_silence_en": "1-2 sentences naming the emotion no one in the room is willing to name",
  "the_silence_zh": "中文：那个房间里没人敢说出口的情绪",
  "share_caption_en": "one screenshot-ready line, max 90 chars",
  "share_caption_zh": "一句可截图分享的中文，最多 30 字"
}

Tone calibration:
- Inner thoughts should feel real, not "deep" — what people actually think, not what makes them look interesting.
- Petty is allowed. Tender is allowed. Both at once is best.
- Do NOT have characters announce their feelings. Show the calculation, the comparison, the small lie.
- If two people clearly want each other or hate each other, write it.
- Avoid "she felt" / "he wondered". Write the thought directly, first person, present tense.
- The silence section is what binds them — the thing no one in the room would dare say aloud.`;

interface GenerateRequest {
  scene: string;
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Server is missing ANTHROPIC_API_KEY." },
      { status: 500 }
    );
  }

  let body: GenerateRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const scene = (body.scene || "").trim();
  if (scene.length < 12) {
    return NextResponse.json(
      { error: "Describe the moment in at least one full sentence." },
      { status: 400 }
    );
  }
  if (scene.length > 4000) {
    return NextResponse.json(
      { error: "Too long — keep it under 4k characters." },
      { status: 400 }
    );
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  try {
    const resp = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1800,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: `Scene:\n${scene}` }],
    });

    const text =
      resp.content[0]?.type === "text" ? resp.content[0].text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Model returned non-JSON.", raw: text.slice(0, 500) },
        { status: 502 }
      );
    }
    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json(
      { error: `Generation failed: ${message}` },
      { status: 502 }
    );
  }
}
