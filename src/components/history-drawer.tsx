"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, History, Search, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SentimentPill } from "@/components/result-cards";
import { countWords } from "@/lib/text-analysis";
import type { HistoryEntry } from "@/lib/history";

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function HistoryDrawer({
  open,
  entries,
  onClose,
  onOpenEntry,
  onDelete,
  onClearAll,
}: {
  open: boolean;
  entries: HistoryEntry[];
  onClose: () => void;
  onOpenEntry: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}) {
  const [query, setQuery] = React.useState("");
  const [confirmClear, setConfirmClear] = React.useState(false);
  const searchRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      setConfirmClear(false);
      // Focus after the slide-in animation starts
      setTimeout(() => searchRef.current?.focus(), 120);
    }
  }, [open]);

  React.useEffect(() => {
    if (!confirmClear) return;
    const t = setTimeout(() => setConfirmClear(false), 3000);
    return () => clearTimeout(t);
  }, [confirmClear]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.analysis.title.toLowerCase().includes(q) ||
        e.text.toLowerCase().includes(q)
    );
  }, [entries, query]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[2px]"
            aria-hidden
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-label="Translation history"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            className="fixed inset-y-0 right-0 z-[61] flex w-[min(420px,100vw)] flex-col border-l border-[color:rgba(var(--overlay),0.08)] bg-[#0c0c10]/95 backdrop-blur-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-[color:rgba(var(--overlay),0.06)] px-5 py-4">
              <History className="size-4 text-zinc-500" aria-hidden />
              <h2 className="text-sm font-medium text-zinc-200">History</h2>
              <span className="text-xs text-zinc-600">
                {entries.length}/{30}
              </span>
              <div className="ml-auto flex items-center gap-1">
                {entries.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (confirmClear) {
                        onClearAll();
                        setConfirmClear(false);
                      } else setConfirmClear(true);
                    }}
                    className={confirmClear ? "text-rose-300" : undefined}
                  >
                    {confirmClear ? "Confirm?" : "Clear all"}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  aria-label="Close history"
                  className="size-8"
                >
                  <X />
                </Button>
              </div>
            </div>

            <div className="border-b border-[color:rgba(var(--overlay),0.06)] px-5 py-3">
              <div className="flex items-center gap-2 rounded-lg border border-[color:rgba(var(--overlay),0.08)] bg-[color:rgba(var(--overlay),0.04)] px-3 py-2 transition-colors focus-within:border-indigo-500/40">
                <Search className="size-3.5 shrink-0 text-zinc-600" aria-hidden />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search translations…"
                  className="w-full bg-transparent text-[13px] text-zinc-200 outline-none placeholder:text-zinc-600"
                  aria-label="Search translations"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {filtered.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
                  <Clock className="size-6 text-zinc-700" aria-hidden />
                  <p className="text-[13px] text-zinc-500">
                    {entries.length === 0
                      ? "Translations you run will be saved here."
                      : "No translations match your search."}
                  </p>
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {filtered.map((entry) => (
                    <li key={entry.id} className="group relative">
                      <button
                        type="button"
                        onClick={() => onOpenEntry(entry)}
                        className="w-full cursor-pointer rounded-xl border border-transparent p-3 text-left transition-colors outline-none hover:border-[color:rgba(var(--overlay),0.07)] hover:bg-[color:rgba(var(--overlay),0.04)] focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        <p className="truncate pr-8 text-[13px] font-medium text-zinc-200">
                          {entry.analysis.title || "Untitled document"}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-600">
                          <SentimentPill label={entry.analysis.bullish_or_bearish} />
                          <span>{countWords(entry.text).toLocaleString()} words</span>
                          <span aria-hidden>·</span>
                          <span>{timeAgo(entry.createdAt)}</span>
                        </div>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(entry.id)}
                        aria-label={`Delete "${entry.analysis.title}"`}
                        className="absolute top-2 right-2 size-7 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 hover:text-rose-300"
                      >
                        <Trash2 />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
