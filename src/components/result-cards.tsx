import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Lightbulb,
  MessageCircleQuestion,
  Minus,
  Newspaper,
  TrendingDown,
  TrendingUp,
  UserMinus,
  UserPlus,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type {
  Analysis,
  ImportantNumber,
  SentimentLabel,
} from "@/lib/analysis";

function CardIcon({
  icon: Icon,
  tone,
}: {
  icon: React.ElementType;
  tone: string;
}) {
  return (
    <div
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
        tone
      )}
      aria-hidden
    >
      <Icon className="size-4" />
    </div>
  );
}

/* Stagger helper: each card fades up with a small incremental delay */
function stagger(index: number): React.CSSProperties {
  return { animationDelay: `${index * 70}ms` };
}

const SENTIMENT_META: Record<
  SentimentLabel,
  {
    icon: React.ElementType;
    badge: "emerald" | "rose" | "default";
    iconTone: string;
    track: string;
    fill: string;
  }
> = {
  Bullish: {
    icon: TrendingUp,
    badge: "emerald",
    iconTone: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20",
    track: "bg-emerald-500/15",
    fill: "bg-gradient-to-r from-emerald-500 to-emerald-400",
  },
  Bearish: {
    icon: TrendingDown,
    badge: "rose",
    iconTone: "bg-rose-500/10 text-rose-300 ring-rose-500/20",
    track: "bg-rose-500/15",
    fill: "bg-gradient-to-r from-rose-500 to-rose-400",
  },
  Neutral: {
    icon: Minus,
    badge: "default",
    iconTone: "bg-[color:rgba(var(--overlay),0.06)] text-zinc-300 ring-[color:rgba(var(--overlay),0.1)]",
    track: "bg-[color:rgba(var(--overlay),0.08)]",
    fill: "bg-gradient-to-r from-zinc-400 to-zinc-300",
  },
};

export function SentimentPill({ label }: { label: SentimentLabel }) {
  const meta = SENTIMENT_META[label];
  const Icon = meta.icon;
  return (
    <Badge variant={meta.badge}>
      <Icon />
      {label}
    </Badge>
  );
}

export function WhatHappenedCard({
  analysis,
  index,
}: {
  analysis: Analysis;
  index: number;
}) {
  return (
    <Card className="animate-fade-up" style={stagger(index)}>
      <CardHeader>
        <CardIcon
          icon={Newspaper}
          tone="bg-indigo-500/10 text-indigo-300 ring-indigo-500/20"
        />
        <CardTitle>What happened</CardTitle>
      </CardHeader>
      <CardContent>{analysis.what_happened}</CardContent>
    </Card>
  );
}

export function WhyItMattersCard({
  analysis,
  index,
}: {
  analysis: Analysis;
  index: number;
}) {
  return (
    <Card className="animate-fade-up" style={stagger(index)}>
      <CardHeader>
        <CardIcon
          icon={Lightbulb}
          tone="bg-amber-500/10 text-amber-300 ring-amber-500/20"
        />
        <CardTitle>Why it matters</CardTitle>
      </CardHeader>
      <CardContent>{analysis.why_it_matters}</CardContent>
    </Card>
  );
}

export function SentimentCard({
  analysis,
  index,
}: {
  analysis: Analysis;
  index: number;
}) {
  const { bullish_or_bearish: label, confidence } = analysis;
  const meta = SENTIMENT_META[label];

  return (
    <Card className="animate-fade-up" style={stagger(index)}>
      <CardHeader>
        <CardIcon icon={meta.icon} tone={meta.iconTone} />
        <CardTitle>Bullish or bearish</CardTitle>
        <div className="ml-auto">
          <SentimentPill label={label} />
        </div>
      </CardHeader>
      <CardContent>
        {/* Confidence: fill carries the sentiment hue; track is a faint step of the same hue */}
        <Progress
          value={confidence}
          className={cn("h-2", meta.track)}
          indicatorClassName={meta.fill}
          aria-label={`Confidence: ${confidence} out of 100`}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
          <span>Confidence</span>
          <span className="font-mono tabular-nums">{confidence} / 100</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function KeyTermsCard({
  analysis,
  index,
}: {
  analysis: Analysis;
  index: number;
}) {
  return (
    <Card className="animate-fade-up" style={stagger(index)}>
      <CardHeader>
        <CardIcon
          icon={BookOpen}
          tone="bg-sky-500/10 text-sky-300 ring-sky-500/20"
        />
        <CardTitle>Key financial terms</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="space-y-4">
          {analysis.key_financial_terms.map(({ term, meaning }) => (
            <div key={term}>
              <dt>
                <Badge variant="sky">{term}</Badge>
              </dt>
              <dd className="mt-1.5 text-[13px] leading-relaxed text-zinc-500">
                {meaning}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

export function SimpleExplanationCard({
  analysis,
  index,
}: {
  analysis: Analysis;
  index: number;
}) {
  return (
    <Card
      className="animate-fade-up border-violet-500/15 bg-gradient-to-b from-violet-500/[0.06] to-transparent"
      style={stagger(index)}
    >
      <CardHeader>
        <CardIcon
          icon={MessageCircleQuestion}
          tone="bg-violet-500/10 text-violet-300 ring-violet-500/20"
        />
        <CardTitle>Simple explanation</CardTitle>
        <Badge variant="violet" className="ml-auto hidden sm:inline-flex">
          Like you&apos;re fifteen
        </Badge>
      </CardHeader>
      <CardContent className="text-[15px] leading-7 text-zinc-300">
        {analysis.explain_like_im_15}
      </CardContent>
    </Card>
  );
}

function StakeholderList({
  items,
  tone,
}: {
  items: string[];
  tone: "emerald" | "rose";
}) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span
            className={cn(
              "mt-2 size-1 shrink-0 rounded-full",
              tone === "emerald" ? "bg-emerald-400" : "bg-rose-400"
            )}
            aria-hidden
          />
          <span className="text-[13px] leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function WhoBenefitsCard({
  analysis,
  index,
}: {
  analysis: Analysis;
  index: number;
}) {
  return (
    <Card className="animate-fade-up" style={stagger(index)}>
      <CardHeader>
        <CardIcon
          icon={UserPlus}
          tone="bg-emerald-500/10 text-emerald-300 ring-emerald-500/20"
        />
        <CardTitle>Who benefits?</CardTitle>
      </CardHeader>
      <CardContent>
        <StakeholderList items={analysis.who_benefits} tone="emerald" />
      </CardContent>
    </Card>
  );
}

export function WhoGetsHurtCard({
  analysis,
  index,
}: {
  analysis: Analysis;
  index: number;
}) {
  return (
    <Card className="animate-fade-up" style={stagger(index)}>
      <CardHeader>
        <CardIcon
          icon={UserMinus}
          tone="bg-rose-500/10 text-rose-300 ring-rose-500/20"
        />
        <CardTitle>Who gets hurt?</CardTitle>
      </CardHeader>
      <CardContent>
        <StakeholderList items={analysis.who_gets_hurt} tone="rose" />
      </CardContent>
    </Card>
  );
}

function StatTileView({ tile }: { tile: ImportantNumber }) {
  const change = tile.change?.trim();
  const down = change?.startsWith("-") || change?.startsWith("−");
  const DeltaIcon = down ? ArrowDownRight : ArrowUpRight;

  return (
    <div className="rounded-xl border border-[color:rgba(var(--overlay),0.06)] bg-[color:rgba(var(--overlay),0.02)] p-4">
      <p className="text-xs text-zinc-500">{tile.label || " "}</p>
      <p className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-50">
        {tile.value}
      </p>
      {change && (
        <p
          className={cn(
            "mt-1.5 flex items-center gap-0.5 text-xs font-medium",
            down ? "text-rose-400" : "text-emerald-400"
          )}
        >
          <DeltaIcon className="size-3" aria-hidden />
          {change}
        </p>
      )}
    </div>
  );
}

export function ImportantNumbersCard({
  analysis,
  index,
}: {
  analysis: Analysis;
  index: number;
}) {
  return (
    <Card className="animate-fade-up" style={stagger(index)}>
      <CardHeader>
        <CardIcon
          icon={BarChart3}
          tone="bg-indigo-500/10 text-indigo-300 ring-indigo-500/20"
        />
        <CardTitle>Important numbers</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {analysis.important_numbers.map((tile, i) => (
            <StatTileView key={`${tile.label}-${i}`} tile={tile} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
