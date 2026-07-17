"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { CircleDollarSign, PencilLine, Percent, ScanText } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getTerm } from "@/lib/glossary";
import {
  detectKeyFigures,
  splitParagraphs,
  tokenize,
  type KeyFigure,
} from "@/lib/text-analysis";

function JargonSpan({
  text,
  termId,
  onSelect,
}: {
  text: string;
  termId: string;
  onSelect: (termId: string) => void;
}) {
  const term = getTerm(termId);
  if (!term) return <>{text}</>;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => onSelect(termId)}
          className="-mx-0.5 cursor-pointer rounded-[4px] bg-amber-400/[0.09] px-0.5 text-amber-200/95 underline decoration-amber-400/50 decoration-dotted underline-offset-[3px] outline-none transition-colors hover:bg-amber-400/20 hover:decoration-amber-300 focus-visible:ring-2 focus-visible:ring-amber-400/50"
        >
          {text}
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-medium text-zinc-100">{term.term}</p>
        <p className="mt-1 text-zinc-400">{term.short}</p>
        <p className="mt-2 text-[11px] font-medium tracking-wide text-amber-300/80 uppercase">
          Click for full explanation
        </p>
      </TooltipContent>
    </Tooltip>
  );
}

function FigureChip({ figure }: { figure: KeyFigure }) {
  const Icon = figure.kind === "currency" ? CircleDollarSign : Percent;
  return (
    <div className="flex shrink-0 items-center gap-2 rounded-lg border border-[color:rgba(var(--overlay),0.07)] bg-[color:rgba(var(--overlay),0.03)] px-3 py-1.5">
      <Icon
        className={
          figure.kind === "currency"
            ? "size-3.5 text-emerald-300/80"
            : "size-3.5 text-indigo-300/80"
        }
        aria-hidden
      />
      <div className="leading-tight">
        <p className="font-mono text-[13px] font-medium text-zinc-100">
          {figure.value}
        </p>
        {figure.context && (
          <p className="max-w-[140px] truncate text-[10px] text-zinc-600">
            {figure.context}
          </p>
        )}
      </div>
    </div>
  );
}

export function DocumentViewer({
  text,
  onEdit,
  onSelectTerm,
}: {
  text: string;
  onEdit: () => void;
  onSelectTerm: (termId: string) => void;
}) {
  const paragraphs = React.useMemo(() => splitParagraphs(text), [text]);
  const figures = React.useMemo(() => detectKeyFigures(text, 6), [text]);
  const tokenized = React.useMemo(
    () => paragraphs.map((p) => tokenize(p)),
    [paragraphs]
  );
  const jargonCount = tokenized
    .flat()
    .filter((t) => t.kind === "jargon").length;

  return (
    <motion.section
      aria-label="Original document with highlighted terms"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="glass flex h-full min-h-[420px] flex-col rounded-2xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[color:rgba(var(--overlay),0.06)] px-5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <ScanText className="size-4 shrink-0 text-zinc-500" aria-hidden />
          <h2 className="truncate text-sm font-medium text-zinc-300">
            Original document
          </h2>
        </div>
        <Button variant="secondary" size="sm" onClick={onEdit}>
          <PencilLine />
          Edit
        </Button>
      </div>

      {figures.length > 0 && (
        <div
          className="flex gap-2 overflow-x-auto border-b border-[color:rgba(var(--overlay),0.06)] px-5 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Key numbers detected in the document"
        >
          {figures.map((f, i) => (
            <FigureChip key={`${f.value}-${i}`} figure={f} />
          ))}
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {tokenized.map((tokens, i) => (
          <p
            key={i}
            id={`doc-para-${i}`}
            className="scroll-mt-4 text-sm leading-relaxed text-zinc-300"
          >
            {tokens.map((token, j) =>
              token.kind === "jargon" ? (
                <JargonSpan
                  key={j}
                  text={token.text}
                  termId={token.termId}
                  onSelect={onSelectTerm}
                />
              ) : token.kind === "number" ? (
                <span key={j} className="font-mono text-[13px] text-zinc-100">
                  {token.text}
                </span>
              ) : (
                <React.Fragment key={j}>{token.text}</React.Fragment>
              )
            )}
          </p>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t border-[color:rgba(var(--overlay),0.06)] px-5 py-2.5 text-xs text-zinc-600">
        <span
          className="size-2 rounded-[3px] bg-amber-400/30 ring-1 ring-amber-400/50"
          aria-hidden
        />
        <span>
          {jargonCount} financial {jargonCount === 1 ? "term" : "terms"}{" "}
          highlighted — hover to preview, click for the full story
        </span>
      </div>
    </motion.section>
  );
}
