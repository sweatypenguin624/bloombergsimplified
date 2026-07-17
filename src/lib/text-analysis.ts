import { JARGON_REGEX, lookupTerm } from "@/lib/glossary";

/* ---------- Tokenization for the rich document viewer ---------- */

export type Token =
  | { kind: "text"; text: string }
  | { kind: "jargon"; text: string; termId: string }
  | { kind: "number"; text: string };

export const NUMBER_REGEX =
  /[+\-−]?\$\s?\d[\d,]*(?:\.\d+)?\s?(?:trillion|billion|million|thousand|[TBMK])?\b|[+\-−]?\d[\d,]*(?:\.\d+)?\s?(?:%|percent|percentage points|pp\b|bps\b|basis points)/gi;

export function tokenize(paragraph: string): Token[] {
  type Span = { start: number; end: number; token: Token };
  const spans: Span[] = [];

  for (const m of paragraph.matchAll(JARGON_REGEX)) {
    const term = lookupTerm(m[0]);
    if (term) {
      spans.push({
        start: m.index,
        end: m.index + m[0].length,
        token: { kind: "jargon", text: m[0], termId: term.id },
      });
    }
  }
  for (const m of paragraph.matchAll(NUMBER_REGEX)) {
    spans.push({
      start: m.index,
      end: m.index + m[0].length,
      token: { kind: "number", text: m[0] },
    });
  }

  // Sort by position; on ties/overlaps jargon wins (it was pushed first at equal start)
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  const tokens: Token[] = [];
  let cursor = 0;
  for (const s of spans) {
    if (s.start < cursor) continue; // overlap with a previous span
    if (s.start > cursor)
      tokens.push({ kind: "text", text: paragraph.slice(cursor, s.start) });
    tokens.push(s.token);
    cursor = s.end;
  }
  if (cursor < paragraph.length)
    tokens.push({ kind: "text", text: paragraph.slice(cursor) });
  return tokens;
}

export const splitParagraphs = (text: string): string[] =>
  text
    .split(/\n{2,}|\r\n{2,}/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);

/* ---------- Jargon census ---------- */

export function countJargon(text: string): { total: number; unique: number } {
  const ids = new Set<string>();
  let total = 0;
  for (const m of text.matchAll(JARGON_REGEX)) {
    const term = lookupTerm(m[0]);
    if (term) {
      total++;
      ids.add(term.id);
    }
  }
  return { total, unique: ids.size };
}

/* ---------- Key figure detection ---------- */

export interface KeyFigure {
  value: string;
  /** Short snippet of the words preceding the number, used as a label. */
  context: string;
  kind: "currency" | "percent";
}

const CONTEXT_STOPWORDS = new Set([
  "of", "the", "a", "an", "to", "at", "was", "is", "are", "were", "and", "or",
  "in", "for", "with", "by", "from", "up", "down", "its", "be", "reached",
  "reported", "totaled", "hit", "than", "about", "approximately", "record",
]);

export function detectKeyFigures(text: string, limit = 8): KeyFigure[] {
  const figures: KeyFigure[] = [];
  const seen = new Set<string>();

  for (const m of text.matchAll(NUMBER_REGEX)) {
    const value = m[0].trim();
    const kind: KeyFigure["kind"] = value.includes("$") ? "currency" : "percent";

    // Label: last few meaningful words before the match
    const before = text.slice(Math.max(0, m.index - 90), m.index);
    const words = before
      .replace(/[()"'.,;:]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
    while (words.length && CONTEXT_STOPWORDS.has(words[words.length - 1].toLowerCase()))
      words.pop();
    const context = words.slice(-4).join(" ");

    const key = `${value}|${context.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    figures.push({ value, context, kind });
    if (figures.length >= limit) break;
  }
  return figures;
}

/* ---------- Paragraph sentiment ---------- */

export type Sentiment = "positive" | "neutral" | "negative";

export interface ParagraphSentiment {
  index: number;
  excerpt: string;
  sentiment: Sentiment;
  positives: number;
  negatives: number;
}

const POSITIVE_WORDS = [
  "up", "rose", "rise", "rising", "record", "growth", "grew", "growing", "beat",
  "beats", "strong", "stronger", "strongest", "exceeded", "exceeds", "raised",
  "raise", "gain", "gains", "gained", "improved", "improving", "improvement",
  "profit", "profitable", "profitability", "surged", "surge", "outperform",
  "outperformed", "favorable", "expand", "expanded", "expanding", "accelerated",
  "accelerating", "momentum", "tailwind", "tailwinds", "robust", "high", "higher",
  "increase", "increased", "increases", "demand", "incredible", "success",
  "successful", "opportunity", "opportunities", "upside", "boom", "booming",
];

const NEGATIVE_WORDS = [
  "down", "fell", "fall", "falling", "decline", "declined", "declining",
  "decrease", "decreased", "miss", "missed", "misses", "weak", "weaker",
  "weakest", "lowered", "cut", "cuts", "loss", "losses", "risk", "risks",
  "risky", "drop", "dropped", "drops", "slowdown", "slowing", "pressure",
  "pressures", "challenge", "challenges", "challenging", "churn", "impairment",
  "layoff", "layoffs", "warning", "warn", "warned", "downgrade", "downgraded",
  "unfavorable", "lower", "plunged", "plunge", "restructuring", "shortfall",
  "headwind", "headwinds", "concern", "concerns", "uncertainty", "uncertain",
  "volatile", "volatility", "litigation", "investigation", "recall", "debt",
];

const wordSet = (words: string[]) => new Set(words);
const POS_SET = wordSet(POSITIVE_WORDS);
const NEG_SET = wordSet(NEGATIVE_WORDS);

export function analyzeSentiment(text: string): ParagraphSentiment[] {
  return splitParagraphs(text).map((para, index) => {
    let positives = 0;
    let negatives = 0;
    for (const raw of para.toLowerCase().split(/[^a-z-]+/)) {
      if (POS_SET.has(raw)) positives++;
      else if (NEG_SET.has(raw)) negatives++;
    }
    const diff = positives - negatives;
    const sentiment: Sentiment =
      diff >= 1 ? "positive" : diff <= -1 ? "negative" : "neutral";
    return {
      index,
      excerpt: para.length > 140 ? `${para.slice(0, 140).trimEnd()}…` : para,
      sentiment,
      positives,
      negatives,
    };
  });
}

/* ---------- Difficulty ---------- */

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface DifficultyReport {
  level: Difficulty;
  /** 0-100, used to fill the meter. */
  score: number;
  jargonPer100Words: number;
  avgWordsPerSentence: number;
}

export function assessDifficulty(text: string): DifficultyReport {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = Math.max(1, words.length);
  const sentences = text.split(/[.!?]+[\s"')\]]|[.!?]+$/).filter((s) => s.trim().length > 2);
  const sentenceCount = Math.max(1, sentences.length);

  const { total: jargonTotal } = countJargon(text);
  const numberMatches = text.match(NUMBER_REGEX)?.length ?? 0;

  const jargonPer100 = (jargonTotal / wordCount) * 100;
  const numbersPer100 = (numberMatches / wordCount) * 100;
  const avgWordsPerSentence = wordCount / sentenceCount;

  const raw =
    jargonPer100 * 16 + avgWordsPerSentence * 1.4 + numbersPer100 * 3.5;
  const score = Math.round(Math.min(100, (raw / 130) * 100));
  const level: Difficulty = score < 40 ? "Easy" : score < 70 ? "Medium" : "Hard";

  return {
    level,
    score,
    jargonPer100Words: Math.round(jargonPer100 * 10) / 10,
    avgWordsPerSentence: Math.round(avgWordsPerSentence),
  };
}

/* ---------- Reading time ---------- */

const WPM = 200;

export const countWords = (text: string): number =>
  text.trim().split(/\s+/).filter(Boolean).length;

export function readingTimeSeconds(wordCount: number): number {
  return Math.max(5, Math.round((wordCount / WPM) * 60));
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.max(5, Math.round(seconds / 5) * 5)} sec`;
  const minutes = Math.round(seconds / 60);
  return `${minutes} min`;
}
