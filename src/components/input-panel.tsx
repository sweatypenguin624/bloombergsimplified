"use client";

import {
  ClipboardPaste,
  Eraser,
  FileText,
  Loader2,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Stage } from "@/components/output-panel";

interface InputPanelProps {
  value: string;
  stage: Stage;
  hasAnalysis: boolean;
  textareaRef?: React.Ref<HTMLTextAreaElement>;
  onChange: (value: string) => void;
  onClear: () => void;
  onExample: () => void;
  onPaste: () => void;
  onTranslate: () => void;
}

export function InputPanel({
  value,
  stage,
  hasAnalysis,
  textareaRef,
  onChange,
  onClear,
  onExample,
  onPaste,
  onTranslate,
}: InputPanelProps) {
  const loading = stage === "loading";
  const empty = value.trim().length === 0;

  return (
    <section
      aria-label="Source document"
      className="glass flex h-full min-h-[420px] flex-col rounded-2xl transition-shadow duration-300 focus-within:border-indigo-500/40 focus-within:shadow-[0_0_0_1px_rgba(99,102,241,0.25),0_0_48px_-16px_rgba(99,102,241,0.35)]"
    >
      <div className="flex items-center justify-between border-b border-[color:rgba(var(--overlay),0.06)] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-zinc-500" aria-hidden />
          <h2 className="text-sm font-medium text-zinc-300">
            Source document
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-zinc-600">
          {value.length.toLocaleString()} characters
        </span>
      </div>

      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste an earnings call, SEC filing, financial article or market news..."
        spellCheck={false}
        className="min-h-0 flex-1 resize-none px-5 py-4"
      />

      <div className="flex flex-wrap items-center gap-2 border-t border-[color:rgba(var(--overlay),0.06)] px-4 py-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          disabled={empty || loading}
        >
          <Eraser />
          Clear
        </Button>
        <Button variant="ghost" size="sm" onClick={onExample} disabled={loading}>
          <FileText />
          Example
        </Button>
        <Button variant="ghost" size="sm" onClick={onPaste} disabled={loading}>
          <ClipboardPaste />
          Paste
        </Button>

        <Button
          size="sm"
          onClick={onTranslate}
          disabled={empty || loading}
          className="ml-auto px-4"
          title="⌘/Ctrl + Enter"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" />
              Translating…
            </>
          ) : (
            <>
              <Sparkles />
              {hasAnalysis ? "Re-translate" : "Translate"}
            </>
          )}
        </Button>
      </div>
    </section>
  );
}
