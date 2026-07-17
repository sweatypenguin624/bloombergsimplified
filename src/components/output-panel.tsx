"use client";

import * as React from "react";
import { RefreshCw, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OverviewStrip } from "@/components/overview-strip";
import { SentimentTimeline } from "@/components/sentiment-timeline";
import { ShareMenu } from "@/components/share-menu";
import {
  ImportantNumbersCard,
  KeyTermsCard,
  SentimentCard,
  SentimentPill,
  SimpleExplanationCard,
  WhatHappenedCard,
  WhoBenefitsCard,
  WhoGetsHurtCard,
  WhyItMattersCard,
} from "@/components/result-cards";
import { formatDuration, type DifficultyReport, type ParagraphSentiment } from "@/lib/text-analysis";
import { LOADING_STEPS, type Analysis } from "@/lib/analysis";

export type Stage = "idle" | "loading" | "done";

export interface Enrichment {
  difficulty: DifficultyReport;
  originalSeconds: number;
  simplifiedSeconds: number;
  jargonUnique: number;
  sentiments: ParagraphSentiment[];
}

function EmptyState() {
  return (
    <div className="animate-fade-in flex h-full min-h-[420px] flex-col items-center justify-center gap-5 px-8 text-center">
      <div className="relative">
        <div
          className="animate-glow-pulse absolute inset-0 rounded-2xl bg-indigo-500/30 blur-2xl"
          aria-hidden
        />
        <div className="glass relative flex size-16 items-center justify-center rounded-2xl">
          <Sparkles className="size-7 text-indigo-300" aria-hidden />
        </div>
      </div>
      <div className="space-y-1.5">
        <p className="text-sm font-medium text-zinc-300">
          Your simplified explanation will appear here.
        </p>
        <p className="text-[13px] text-zinc-600">
          Paste a document on the left and press Translate.
        </p>
      </div>
    </div>
  );
}

function SkeletonCard({ lines }: { lines: number }) {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-lg" />
        <Skeleton className="h-3.5 w-32" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton
            key={i}
            className="h-3"
            style={{ width: `${100 - i * 9 - (i % 2) * 6}%` }}
          />
        ))}
      </div>
    </Card>
  );
}

function LoadingState() {
  const [step, setStep] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(
      () => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)),
      900
    );
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="animate-fade-in space-y-4">
      <Card className="gap-3">
        <div className="flex items-center justify-between">
          <p
            key={step}
            className="animate-fade-in text-sm text-zinc-300"
            aria-live="polite"
          >
            {LOADING_STEPS[step]}
          </p>
          <Sparkles
            className="size-4 animate-pulse text-indigo-300"
            aria-hidden
          />
        </div>
        {/* Crawls toward ~92% while the request is in flight; unmounts on completion */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[color:rgba(var(--overlay),0.06)]">
          <div className="animate-progress-crawl h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
        </div>
      </Card>

      <SkeletonCard lines={3} />
      <SkeletonCard lines={2} />
      <div className="grid gap-4 md:grid-cols-2">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
      </div>
    </div>
  );
}

function Results({
  analysis,
  enrich,
  onRegenerate,
  onJump,
}: {
  analysis: Analysis;
  enrich: Enrichment | null;
  onRegenerate: () => void;
  onJump: (index: number) => void;
}) {
  return (
    <div className="space-y-4 pb-2">
      {/* z-20 keeps the ShareMenu popover above the sibling cards' stacking contexts */}
      <div className="animate-fade-up relative z-20 flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold tracking-tight text-zinc-50">
            {analysis.title}
          </h2>
          {analysis.one_sentence_summary && (
            <p className="mt-1 text-[13px] leading-relaxed text-zinc-500">
              {analysis.one_sentence_summary}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <SentimentPill label={analysis.bullish_or_bearish} />
            <Badge variant="indigo">
              <Sparkles />
              Simplified
            </Badge>
            <Badge variant="outline" className="hidden sm:inline-flex">
              AI-generated
            </Badge>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <ShareMenu analysis={analysis} />
          <Button variant="ghost" size="sm" onClick={onRegenerate}>
            <RefreshCw />
            Regenerate
          </Button>
        </div>
      </div>

      {enrich && (
        <OverviewStrip
          difficulty={enrich.difficulty}
          originalSeconds={enrich.originalSeconds}
          simplifiedSeconds={enrich.simplifiedSeconds}
          jargonUnique={enrich.jargonUnique}
          formatDuration={formatDuration}
        />
      )}

      <WhatHappenedCard analysis={analysis} index={1} />
      <WhyItMattersCard analysis={analysis} index={2} />
      <SentimentCard analysis={analysis} index={3} />
      {analysis.important_numbers.length > 0 && (
        <ImportantNumbersCard analysis={analysis} index={4} />
      )}
      {enrich && enrich.sentiments.length > 1 && (
        <SentimentTimeline paragraphs={enrich.sentiments} onJump={onJump} />
      )}
      {analysis.key_financial_terms.length > 0 && (
        <KeyTermsCard analysis={analysis} index={5} />
      )}
      <SimpleExplanationCard analysis={analysis} index={6} />
      {(analysis.who_benefits.length > 0 ||
        analysis.who_gets_hurt.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {analysis.who_benefits.length > 0 && (
            <WhoBenefitsCard analysis={analysis} index={7} />
          )}
          {analysis.who_gets_hurt.length > 0 && (
            <WhoGetsHurtCard analysis={analysis} index={8} />
          )}
        </div>
      )}
    </div>
  );
}

export function OutputPanel({
  stage,
  analysis,
  enrich,
  onRegenerate,
  onJump,
}: {
  stage: Stage;
  analysis: Analysis | null;
  enrich: Enrichment | null;
  onRegenerate: () => void;
  onJump: (index: number) => void;
}) {
  return (
    <section
      aria-label="Simplified explanation"
      className="min-h-0 min-w-0 lg:overflow-y-auto lg:pr-1"
    >
      {stage === "idle" && <EmptyState />}
      {stage === "loading" && <LoadingState />}
      {stage === "done" && analysis && (
        <Results
          analysis={analysis}
          enrich={enrich}
          onRegenerate={onRegenerate}
          onJump={onJump}
        />
      )}
    </section>
  );
}
