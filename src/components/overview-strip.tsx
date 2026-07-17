"use client";

import { motion } from "framer-motion";
import { BookOpen, Gauge, MoveRight, Timer } from "lucide-react";

import { cn } from "@/lib/utils";
import type { DifficultyReport } from "@/lib/text-analysis";

const DIFFICULTY_META = {
  Easy: { color: "text-emerald-300", segments: 1, fill: "bg-emerald-400" },
  Medium: { color: "text-amber-300", segments: 2, fill: "bg-amber-400" },
  Hard: { color: "text-rose-300", segments: 3, fill: "bg-rose-400" },
} as const;

function Tile({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
      className="glass flex min-h-[76px] flex-col justify-between gap-2 rounded-xl px-4 py-3"
    >
      <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
        <Icon className="size-3" aria-hidden />
        {label}
      </p>
      {children}
    </motion.div>
  );
}

export function OverviewStrip({
  difficulty,
  originalSeconds,
  simplifiedSeconds,
  jargonUnique,
  formatDuration,
}: {
  difficulty: DifficultyReport;
  originalSeconds: number;
  simplifiedSeconds: number;
  jargonUnique: number;
  formatDuration: (s: number) => string;
}) {
  const meta = DIFFICULTY_META[difficulty.level];
  const saved = Math.max(
    0,
    Math.round((1 - simplifiedSeconds / Math.max(1, originalSeconds)) * 100)
  );

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      <Tile icon={Gauge} label="Difficulty">
        <div className="flex items-center justify-between gap-3">
          <span className={cn("text-sm font-semibold", meta.color)}>
            {difficulty.level}
          </span>
          <div
            className="flex flex-1 gap-1"
            role="meter"
            aria-valuenow={meta.segments}
            aria-valuemin={0}
            aria-valuemax={3}
            aria-label={`Difficulty: ${difficulty.level}`}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-[color:rgba(var(--overlay),0.07)]"
              >
                {i < meta.segments && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ delay: 0.25 + i * 0.12, duration: 0.35, ease: "easeOut" }}
                    className={cn("h-full rounded-full", meta.fill)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </Tile>

      <Tile icon={Timer} label="Reading time">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-zinc-500 line-through decoration-zinc-600">
            {formatDuration(originalSeconds)}
          </span>
          <MoveRight className="size-3.5 text-zinc-600" aria-hidden />
          <span className="font-semibold text-zinc-100">
            {formatDuration(simplifiedSeconds)}
          </span>
          {saved > 0 && (
            <span className="ml-auto rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              −{saved}%
            </span>
          )}
        </div>
      </Tile>

      <Tile icon={BookOpen} label="Jargon decoded">
        <p className="text-sm">
          <span className="font-semibold text-zinc-100">{jargonUnique}</span>{" "}
          <span className="text-zinc-500">
            {jargonUnique === 1 ? "term" : "terms"} highlighted in the original
          </span>
        </p>
      </Tile>
    </motion.div>
  );
}
