"use client";

import { motion } from "framer-motion";
import { Activity } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ParagraphSentiment, Sentiment } from "@/lib/text-analysis";

const SENTIMENT_META: Record<
  Sentiment,
  { label: string; dot: string; text: string }
> = {
  positive: { label: "Positive", dot: "bg-emerald-400 ring-emerald-400/25", text: "text-emerald-300" },
  neutral: { label: "Neutral", dot: "bg-zinc-500 ring-zinc-500/25", text: "text-zinc-400" },
  negative: { label: "Negative", dot: "bg-rose-400 ring-rose-400/25", text: "text-rose-300" },
};

export function SentimentTimeline({
  paragraphs,
  onJump,
}: {
  paragraphs: ParagraphSentiment[];
  onJump: (index: number) => void;
}) {
  if (paragraphs.length === 0) return null;

  const counts = paragraphs.reduce(
    (acc, p) => ((acc[p.sentiment] += 1), acc),
    { positive: 0, neutral: 0, negative: 0 } as Record<Sentiment, number>
  );

  return (
    <Card className="animate-fade-up" style={{ animationDelay: "560ms" }}>
      <CardHeader>
        <div
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-fuchsia-500/10 text-fuchsia-300 ring-1 ring-fuchsia-500/20 ring-inset"
          aria-hidden
        >
          <Activity className="size-4" />
        </div>
        <CardTitle>Sentiment timeline</CardTitle>
        <div className="ml-auto flex items-center gap-3 text-[11px] text-zinc-500">
          {(Object.keys(counts) as Sentiment[]).map(
            (s) =>
              counts[s] > 0 && (
                <span key={s} className="flex items-center gap-1.5">
                  <span className={cn("size-1.5 rounded-full", SENTIMENT_META[s].dot)} />
                  {counts[s]}
                </span>
              )
          )}
        </div>
      </CardHeader>
      <CardContent>
        <motion.ol
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          className="relative space-y-1 before:absolute before:top-3 before:bottom-3 before:left-[5px] before:w-px before:bg-[color:rgba(var(--overlay),0.08)]"
        >
          {paragraphs.map((p) => {
            const meta = SENTIMENT_META[p.sentiment];
            return (
              <motion.li
                key={p.index}
                variants={{
                  hidden: { opacity: 0, x: -8 },
                  show: { opacity: 1, x: 0 },
                }}
              >
                <button
                  type="button"
                  onClick={() => onJump(p.index)}
                  className="group flex w-full cursor-pointer items-start gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-[color:rgba(var(--overlay),0.04)] focus-visible:ring-2 focus-visible:ring-ring/50 outline-none"
                  aria-label={`Jump to paragraph ${p.index + 1} (${meta.label})`}
                >
                  <span
                    className={cn(
                      "relative z-10 mt-1.5 size-[11px] shrink-0 rounded-full ring-4",
                      meta.dot
                    )}
                    aria-hidden
                  />
                  <span className="min-w-0">
                    <span className={cn("text-[11px] font-medium tracking-wide uppercase", meta.text)}>
                      {meta.label} · ¶{p.index + 1}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[13px] leading-relaxed text-zinc-500 transition-colors group-hover:text-zinc-400">
                      {p.excerpt}
                    </span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </motion.ol>
      </CardContent>
    </Card>
  );
}
