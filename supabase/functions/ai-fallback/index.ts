// AI fallback for ingredients not in the curated `additives` table (project brief section 6/8/11).
//
// Contract: results are ALWAYS returned to the client as severity "unverified" (0 score impact,
// scoreConfig.severityDeductions.unverified = 0) — never the AI's own guessed severity. The raw
// guess is stored in `ai_resolutions.result_json` for the developer to review later; it never
// reaches the scoring engine on its own.
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const GROQ_MODEL = "llama-3.1-8b-instant";
const DEFAULT_DAILY_CAP = 100;
const DEFAULT_PER_DEVICE_DAILY_CAP = 20;

type RequestBody = {
  normalizedName: string;
  eNumber: string | null;
  deviceId: string;
};

type GroqJudgement = {
  isLikelyAdditiveOfConcern: boolean;
  suggestedSeverity: "high" | "moderate" | "low" | "none";
  reasoning: string;
};

function toResponse(judgement: GroqJudgement, normalizedName: string): Response {
  const isConcern = judgement.isLikelyAdditiveOfConcern && judgement.suggestedSeverity !== "none";
  if (!isConcern) {
    return Response.json({ status: "not_flagged" });
  }
  return Response.json({
    status: "ok",
    canonicalName: normalizedName,
    severity: "unverified",
    summary: judgement.reasoning,
  });
}

function startOfTodayIso(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
}

async function callGroq(ingredient: RequestBody): Promise<GroqJudgement> {
  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey) throw new Error("GROQ_API_KEY is not configured");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You help a food-safety app flag food additives that may warrant closer review. " +
            "Never state a health claim as fact — only note what kind of concern (if any) is " +
            "typically associated with the ingredient, phrased cautiously (e.g. 'sometimes " +
            "associated with...'). Respond with JSON only, matching this exact shape: " +
            '{"isLikelyAdditiveOfConcern": boolean, "suggestedSeverity": "high"|"moderate"|"low"|"none", "reasoning": string}. ' +
            "reasoning must be one short sentence. If the ingredient is a common, uncontroversial " +
            'food (e.g. water, sugar, salt), respond with suggestedSeverity "none".',
        },
        {
          role: "user",
          content: `Ingredient: ${ingredient.normalizedName}${ingredient.eNumber ? ` (${ingredient.eNumber})` : ""}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API request failed with status ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Groq API returned no content");

  return JSON.parse(content) as GroqJudgement;
}

export default {
  fetch: withSupabase({ auth: ["publishable"] }, async (req, ctx) => {
    const body = (await req.json()) as RequestBody;

    if (Deno.env.get("AI_FALLBACK_ENABLED") === "false") {
      return Response.json({ status: "disabled" });
    }

    // Cache check: never pay for the same ingredient twice.
    const { data: cached } = await ctx.supabaseAdmin
      .from("ai_resolutions")
      .select("result_json")
      .eq("normalized_name", body.normalizedName)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (cached) {
      return toResponse(cached.result_json as GroqJudgement, body.normalizedName);
    }

    const dailyCap = Number(Deno.env.get("AI_FALLBACK_DAILY_CAP") ?? DEFAULT_DAILY_CAP);
    const perDeviceDailyCap = Number(Deno.env.get("AI_FALLBACK_PER_DEVICE_DAILY_CAP") ?? DEFAULT_PER_DEVICE_DAILY_CAP);
    const since = startOfTodayIso();

    const { count: globalCountToday } = await ctx.supabaseAdmin
      .from("ai_resolutions")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since);

    if ((globalCountToday ?? 0) >= dailyCap) {
      return Response.json({ status: "rate_limited" });
    }

    const { count: deviceCountToday } = await ctx.supabaseAdmin
      .from("ai_resolutions")
      .select("id", { count: "exact", head: true })
      .eq("device_id", body.deviceId)
      .gte("created_at", since);

    if ((deviceCountToday ?? 0) >= perDeviceDailyCap) {
      return Response.json({ status: "rate_limited" });
    }

    try {
      const judgement = await callGroq(body);

      await ctx.supabaseAdmin.from("ai_resolutions").insert({
        normalized_name: body.normalizedName,
        result_json: judgement,
        model: GROQ_MODEL,
        device_id: body.deviceId,
        review_status: "pending_review",
      });

      return toResponse(judgement, body.normalizedName);
    } catch (error) {
      return Response.json({ status: "error", message: String(error) }, { status: 502 });
    }
  }),
};
