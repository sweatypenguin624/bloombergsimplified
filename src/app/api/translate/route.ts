import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const maxDuration = 60;

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";
const MAX_INPUT_CHARS = 48_000;
const MAX_ATTEMPTS = 3;
const ATTEMPT_TIMEOUT_MS = 35_000;
const TOTAL_BUDGET_MS = 55_000;

const SYSTEM_PROMPT = `You are a senior Wall Street equity analyst.

The user will provide financial news, SEC filings, earnings calls, quarterly reports, or annual reports.

Your task is NOT to summarize. Instead, explain the document as if teaching a smart university student who knows programming but very little finance.

Return ONLY valid JSON — no markdown, no code fences, no commentary — in exactly this format:

{
  "title": "a short, human headline for what this document says",
  "what_happened": "a plain-English explanation of the events described in the document",
  "why_it_matters": "why a reader should care — the bigger picture and second-order effects",
  "bullish_or_bearish": "Bullish | Bearish | Neutral",
  "confidence": 0,
  "important_numbers": [
    { "label": "what the number measures", "value": "$35.1B", "change": "+94% vs last year" }
  ],
  "key_financial_terms": [
    { "term": "EBITDA", "meaning": "what it means in plain English, as used in this document" }
  ],
  "who_benefits": ["who, and one short reason why"],
  "who_gets_hurt": ["who, and one short reason why"],
  "one_sentence_summary": "the entire document in one sentence",
  "explain_like_im_15": "a friendly, analogy-driven explanation a 15-year-old would understand"
}

Rules:
- "confidence" is an integer from 0 to 100 measuring how strongly the evidence supports your bullish_or_bearish call.
- Include 3-6 important_numbers, 3-6 key_financial_terms, and 2-4 entries each in who_benefits and who_gets_hurt.
- "change" in important_numbers is optional — omit it when the document gives no comparison.
- Write every value in plain English; define jargon instead of using it.
- If the input is not a financial document, still return the JSON format: set bullish_or_bearish to "Neutral", confidence below 20, and use "title" and "what_happened" to explain that the text does not appear to be a financial document.`;

/* Forgiving schema: normalizes common model deviations instead of failing the request. */
const stakeholderSchema = z
  .union([
    z.string(),
    z
      .record(z.string(), z.unknown())
      .transform((o) =>
        Object.values(o)
          .filter((v): v is string => typeof v === "string")
          .join(" — ")
      ),
  ])
  .transform((s) => s.trim())
  .pipe(z.string().min(1));

const analysisSchema = z.object({
  title: z.coerce.string().catch(""),
  what_happened: z.coerce.string().catch(""),
  why_it_matters: z.coerce.string().catch(""),
  bullish_or_bearish: z
    .string()
    .catch("Neutral")
    .transform((s) => {
      const t = s.trim().toLowerCase();
      if (t.startsWith("bull")) return "Bullish" as const;
      if (t.startsWith("bear")) return "Bearish" as const;
      return "Neutral" as const;
    }),
  confidence: z.coerce
    .number()
    .catch(50)
    .transform((n) => Math.round(Math.min(100, Math.max(0, n)))),
  important_numbers: z
    .array(
      z.union([
        z.object({
          label: z.coerce.string().catch(""),
          value: z.coerce.string().catch(""),
          change: z.coerce
            .string()
            .nullish()
            .transform((v) => (v ? v : undefined)),
        }),
        z.string().transform((s) => ({ label: "", value: s, change: undefined })),
      ])
    )
    .catch([]),
  key_financial_terms: z
    .array(
      z.object({
        term: z.coerce.string().catch(""),
        meaning: z.coerce.string().catch(""),
      })
    )
    .catch([]),
  who_benefits: z.array(stakeholderSchema).catch([]),
  who_gets_hurt: z.array(stakeholderSchema).catch([]),
  one_sentence_summary: z.coerce.string().catch(""),
  explain_like_im_15: z.coerce.string().catch(""),
});

class RetryableError extends Error {
  constructor(
    message: string,
    public status: number,
    public retryAfterMs?: number
  ) {
    super(message);
  }
}

function extractJson(content: string): unknown {
  // Models occasionally wrap JSON in code fences or prose despite instructions.
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("No JSON object in response");
  return JSON.parse(content.slice(start, end + 1));
}

async function callGroq(text: string, apiKey: string, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL ?? DEFAULT_MODEL,
        temperature: 0.4,
        max_tokens: 4096,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: text },
        ],
      }),
      signal: controller.signal,
    });
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "AbortError";
    throw new RetryableError(
      timedOut ? "The AI request timed out." : "Could not reach the AI service.",
      timedOut ? 504 : 502
    );
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 429 || res.status >= 500) {
    const retryAfter = Number(res.headers.get("retry-after"));
    throw new RetryableError(
      res.status === 429
        ? "The AI service is rate-limited right now."
        : "The AI service returned an error.",
      res.status,
      Number.isFinite(retryAfter) ? retryAfter * 1000 : undefined
    );
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const detail =
      (data as { error?: { message?: string } } | null)?.error?.message ??
      `Groq request failed with status ${res.status}`;
    // Non-retryable client error (bad key, bad model, request too large…)
    throw new Error(detail);
  }

  const content: unknown = (
    data as { choices?: { message?: { content?: unknown } }[] }
  )?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new RetryableError("The model returned an empty response.", 502);
  }

  const parsed = analysisSchema.parse(extractJson(content));
  if (!parsed.what_happened && !parsed.explain_like_im_15) {
    throw new RetryableError("The model returned an unusable response.", 502);
  }
  return parsed;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const text =
    typeof (body as { text?: unknown })?.text === "string"
      ? ((body as { text: string }).text ?? "").trim()
      : "";

  if (!text) {
    return NextResponse.json(
      { error: "Please paste a document to translate." },
      { status: 400 }
    );
  }
  if (text.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      {
        error: `Document is too long — please keep it under ${MAX_INPUT_CHARS.toLocaleString()} characters.`,
      },
      { status: 413 }
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY is not configured. Add it to .env.local and restart the dev server.",
      },
      { status: 500 }
    );
  }

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 3_000) break;

    try {
      const analysis = await callGroq(
        text,
        apiKey,
        Math.min(ATTEMPT_TIMEOUT_MS, remaining)
      );
      return NextResponse.json(analysis);
    } catch (err) {
      lastError = err;

      // Malformed / unparseable model JSON is retryable; hard client errors are not.
      const retryable =
        err instanceof RetryableError ||
        err instanceof SyntaxError ||
        err instanceof z.ZodError ||
        (err instanceof Error && err.message === "No JSON object in response");
      if (!retryable || attempt === MAX_ATTEMPTS) break;

      const backoff =
        err instanceof RetryableError && err.retryAfterMs
          ? err.retryAfterMs
          : 600 * attempt;
      await sleep(Math.min(backoff, Math.max(0, deadline - Date.now() - 3_000)));
    }
  }

  if (lastError instanceof RetryableError) {
    return NextResponse.json(
      { error: `${lastError.message} Please try again in a moment.` },
      { status: lastError.status }
    );
  }
  if (lastError instanceof SyntaxError || lastError instanceof z.ZodError) {
    return NextResponse.json(
      { error: "The model returned malformed JSON. Please try again." },
      { status: 502 }
    );
  }
  return NextResponse.json(
    {
      error:
        lastError instanceof Error
          ? lastError.message
          : "Something went wrong while analyzing the document.",
    },
    { status: 502 }
  );
}
