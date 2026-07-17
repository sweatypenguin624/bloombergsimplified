"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";

import { DocumentViewer } from "@/components/document-viewer";
import { GlossaryPanel } from "@/components/glossary-panel";
import { HistoryDrawer } from "@/components/history-drawer";
import { InputPanel } from "@/components/input-panel";
import { Navbar } from "@/components/navbar";
import {
  OutputPanel,
  type Enrichment,
  type Stage,
} from "@/components/output-panel";
import { StatusBar } from "@/components/status-bar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { EXAMPLE_TEXT, type Analysis } from "@/lib/analysis";
import {
  addToHistory,
  clearHistory,
  loadHistory,
  removeFromHistory,
  type HistoryEntry,
} from "@/lib/history";
import {
  analyzeSentiment,
  assessDifficulty,
  countJargon,
  countWords,
  readingTimeSeconds,
} from "@/lib/text-analysis";

export default function Home() {
  const [text, setText] = React.useState("");
  /** Snapshot of the text the current analysis was generated from. */
  const [source, setSource] = React.useState("");
  const [stage, setStage] = React.useState<Stage>("idle");
  const [analysis, setAnalysis] = React.useState<Analysis | null>(null);
  const [editing, setEditing] = React.useState(true);
  const [selectedTerm, setSelectedTerm] = React.useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [history, setHistory] = React.useState<HistoryEntry[]>([]);
  const abortRef = React.useRef<AbortController | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    setHistory(loadHistory());
    return () => abortRef.current?.abort();
  }, []);

  const translate = React.useCallback(async () => {
    const doc = text.trim();
    if (!doc) {
      toast.error("Paste a document first.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStage("loading");
    setSelectedTerm(null);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: doc }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          (data as { error?: string } | null)?.error ??
            `Request failed with status ${res.status}.`
        );
      }

      const result = data as Analysis;
      setAnalysis(result);
      setSource(doc);
      setStage("done");
      setEditing(false);
      setHistory(addToHistory(doc, result));
      toast.success("Explanation ready");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      // Keep the previous result on screen if there was one
      setStage(analysis ? "done" : "idle");
      toast.error(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }, [text, analysis]);

  const clear = React.useCallback(() => {
    abortRef.current?.abort();
    setText("");
    setSource("");
    setAnalysis(null);
    setStage("idle");
    setEditing(true);
    setSelectedTerm(null);
  }, []);

  const pasteFromClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setText((prev) => (prev ? `${prev}\n\n${clip}` : clip));
    } catch {
      toast.error("Couldn't read the clipboard — check browser permissions.");
    }
  };

  const openEntry = (entry: HistoryEntry) => {
    abortRef.current?.abort();
    setText(entry.text);
    setSource(entry.text);
    setAnalysis(entry.analysis);
    setStage("done");
    setEditing(false);
    setSelectedTerm(null);
    setHistoryOpen(false);
  };

  const jumpToParagraph = React.useCallback(
    (index: number) => {
      const scroll = () => {
        const el = document.getElementById(`doc-para-${index}`);
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.animate(
          [
            { backgroundColor: "rgba(99,102,241,0.18)" },
            { backgroundColor: "transparent" },
          ],
          { duration: 1400, easing: "ease-out" }
        );
      };
      if (editing) {
        setEditing(false);
        setTimeout(scroll, 380); // wait for the viewer to mount
      } else {
        scroll();
      }
    },
    [editing]
  );

  // Keyboard shortcuts: ⌘/Ctrl+Enter translate, ⌘/Ctrl+K focus input, Esc reset
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "Enter") {
        e.preventDefault();
        if (stage !== "loading") translate();
      } else if (mod && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setEditing(true);
        setTimeout(() => textareaRef.current?.focus(), 80);
      } else if (e.key === "Escape") {
        if (selectedTerm) setSelectedTerm(null);
        else if (historyOpen) setHistoryOpen(false);
        else if (stage === "done" || text) {
          clear();
          textareaRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, text, selectedTerm, historyOpen, translate, clear]);

  const enrich = React.useMemo<Enrichment | null>(() => {
    if (!analysis || !source) return null;
    const simplifiedWords = countWords(
      [
        analysis.title,
        analysis.one_sentence_summary,
        analysis.what_happened,
        analysis.why_it_matters,
        analysis.explain_like_im_15,
      ].join(" ")
    );
    return {
      difficulty: assessDifficulty(source),
      originalSeconds: readingTimeSeconds(countWords(source)),
      simplifiedSeconds: readingTimeSeconds(simplifiedWords),
      jargonUnique: countJargon(source).unique,
      sentiments: analyzeSentiment(source),
    };
  }, [analysis, source]);

  const words = React.useMemo(() => countWords(text), [text]);
  const readingTime =
    words === 0 ? "—" : `${Math.max(1, Math.ceil(words / 200))} min`;
  const language = words === 0 ? "—" : "English";

  const showViewer = stage === "done" && !editing && !!analysis;

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-dvh flex-col">
        {/* Ambient background glows */}
        <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_-10%,rgba(99,102,241,0.13),transparent_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_85%_110%,rgba(139,92,246,0.08),transparent_70%)]" />
        </div>

        <Navbar onOpenHistory={() => setHistoryOpen(true)} />

        <main className="mx-auto w-full max-w-[1440px] flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6 lg:min-h-0 lg:overflow-hidden">
          <div className="grid h-full gap-4 sm:gap-6 lg:grid-cols-2">
            <div className="relative h-full min-h-[420px] min-w-0">
              <AnimatePresence mode="wait" initial={false}>
                {showViewer ? (
                  <DocumentViewer
                    key="viewer"
                    text={source}
                    onEdit={() => setEditing(true)}
                    onSelectTerm={setSelectedTerm}
                  />
                ) : (
                  <motion.div
                    key="editor"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="h-full"
                  >
                    <InputPanel
                      value={text}
                      stage={stage}
                      hasAnalysis={!!analysis}
                      textareaRef={textareaRef}
                      onChange={setText}
                      onClear={clear}
                      onExample={() => setText(EXAMPLE_TEXT)}
                      onPaste={pasteFromClipboard}
                      onTranslate={translate}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <OutputPanel
              stage={stage}
              analysis={analysis}
              enrich={enrich}
              onRegenerate={translate}
              onJump={jumpToParagraph}
            />
          </div>
        </main>

        <StatusBar
          words={words}
          readingTime={readingTime}
          language={language}
          stage={stage}
        />

        <GlossaryPanel
          termId={selectedTerm}
          onClose={() => setSelectedTerm(null)}
        />
        <HistoryDrawer
          open={historyOpen}
          entries={history}
          onClose={() => setHistoryOpen(false)}
          onOpenEntry={openEntry}
          onDelete={(id) => setHistory(removeFromHistory(id))}
          onClearAll={() => setHistory(clearHistory())}
        />
      </div>
    </TooltipProvider>
  );
}
