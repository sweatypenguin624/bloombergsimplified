"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Quote, TrendingUp, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTerm } from "@/lib/glossary";

function Section({
  icon: Icon,
  label,
  tone,
  children,
}: {
  icon: React.ElementType;
  label: string;
  tone: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className={`flex items-center gap-1.5 text-[11px] font-medium tracking-wide uppercase ${tone}`}>
        <Icon className="size-3" aria-hidden />
        {label}
      </p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
        {children}
      </p>
    </div>
  );
}

export function GlossaryPanel({
  termId,
  onClose,
}: {
  termId: string | null;
  onClose: () => void;
}) {
  const term = termId ? getTerm(termId) : undefined;

  return (
    <AnimatePresence>
      {term && (
        <motion.aside
          key="glossary"
          role="dialog"
          aria-label={`Glossary: ${term.term}`}
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="fixed right-4 bottom-12 z-[60] w-[min(380px,calc(100vw-2rem))] rounded-2xl border border-[color:rgba(var(--overlay),0.1)] bg-[#101014]/95 p-5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:right-6 sm:bottom-14"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <Badge variant="amber" className="mb-2">
                <BookOpen />
                Glossary
              </Badge>
              <h3 className="text-base font-semibold tracking-tight text-zinc-50">
                {term.term}
              </h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close glossary"
              className="size-7 shrink-0"
            >
              <X />
            </Button>
          </div>

          {/* Re-keyed so switching terms re-runs the stagger */}
          <motion.div
            key={term.id}
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.06 } },
            }}
            className="mt-4 space-y-4"
          >
            {(
              [
                { icon: BookOpen, label: "Definition", tone: "text-sky-300/90", body: term.definition },
                { icon: Quote, label: "Example", tone: "text-violet-300/90", body: term.example },
                { icon: TrendingUp, label: "Why investors care", tone: "text-emerald-300/90", body: term.whyInvestorsCare },
              ] as const
            ).map((s) => (
              <motion.div
                key={s.label}
                variants={{
                  hidden: { opacity: 0, y: 8 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <Section icon={s.icon} label={s.label} tone={s.tone}>
                  {s.body}
                </Section>
              </motion.div>
            ))}
          </motion.div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
