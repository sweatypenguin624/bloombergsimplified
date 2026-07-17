"use client";

import * as React from "react";
import { Clock, Globe, Type } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Stage } from "@/components/output-panel";

interface StatusBarProps {
  words: number;
  readingTime: string;
  language: string;
  stage: Stage;
}

const STAGE_META: Record<Stage, { label: string; dot: string }> = {
  idle: { label: "Ready", dot: "bg-zinc-500" },
  loading: { label: "Analyzing…", dot: "bg-indigo-400 animate-pulse" },
  done: { label: "Complete", dot: "bg-emerald-400" },
};

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-[5px] border border-[color:rgba(var(--overlay),0.1)] bg-[color:rgba(var(--overlay),0.05)] px-1.5 py-px font-sans text-[10px] text-zinc-400">
      {children}
    </kbd>
  );
}

export function StatusBar({
  words,
  readingTime,
  language,
  stage,
}: StatusBarProps) {
  const meta = STAGE_META[stage];
  const [mod, setMod] = React.useState("Ctrl");
  React.useEffect(() => {
    if (/Mac|iP/.test(navigator.platform)) setMod("⌘");
  }, []);

  return (
    <footer className="glass-bar sticky bottom-0 z-50 border-t border-[color:rgba(var(--overlay),0.06)]">
      <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-4 text-xs text-zinc-500 sm:px-6">
        <div className="flex items-center gap-2">
          <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
          <span>{meta.label}</span>
        </div>

        <div
          className="hidden items-center gap-3 text-[11px] text-zinc-600 xl:flex"
          aria-label="Keyboard shortcuts"
        >
          <span className="flex items-center gap-1.5">
            <Kbd>{mod}⏎</Kbd> Translate
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>{mod}K</Kbd> Focus
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Esc</Kbd> Reset
          </span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <span className="flex items-center gap-1.5">
            <Type className="size-3" aria-hidden />
            <span className="font-mono tabular-nums">
              {words.toLocaleString()}
            </span>
            <span className="hidden sm:inline">words</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-3" aria-hidden />
            <span className="font-mono tabular-nums">{readingTime}</span>
            <span className="hidden sm:inline">read</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Globe className="size-3" aria-hidden />
            <span>{language}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
