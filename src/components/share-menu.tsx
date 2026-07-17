"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  FileDown,
  FileText,
  ImageDown,
  Share2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  buildMarkdown,
  downloadMarkdown,
  downloadShareCard,
  drawShareCard,
  exportPdf,
} from "@/lib/export";
import type { Analysis } from "@/lib/analysis";

function MenuItem({
  icon: Icon,
  label,
  hint,
  onClick,
  done,
}: {
  icon: React.ElementType;
  label: string;
  hint: string;
  onClick: () => void;
  done?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors outline-none hover:bg-[color:rgba(var(--overlay),0.06)] focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      {done ? (
        <Check className="size-4 shrink-0 text-emerald-400" aria-hidden />
      ) : (
        <Icon className="size-4 shrink-0 text-zinc-400" aria-hidden />
      )}
      <span className="min-w-0">
        <span className="block text-[13px] font-medium text-zinc-200">
          {label}
        </span>
        <span className="block truncate text-[11px] text-zinc-600">{hint}</span>
      </span>
    </button>
  );
}

export function ShareMenu({ analysis }: { analysis: Analysis }) {
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  // Live preview of the share card
  React.useEffect(() => {
    if (open && canvasRef.current) drawShareCard(canvasRef.current, analysis);
  }, [open, analysis]);

  const copyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdown(analysis));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
      toast.success("Markdown copied to clipboard");
    } catch {
      toast.error("Couldn't access the clipboard.");
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Share2 />
        Share
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Share and export"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute right-0 z-50 mt-2 w-[320px] origin-top-right rounded-2xl border border-[color:rgba(var(--overlay),0.1)] bg-[#101014]/95 p-2 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
          >
            <div className="overflow-hidden rounded-lg border border-[color:rgba(var(--overlay),0.07)]">
              <canvas
                ref={canvasRef}
                className="block aspect-[1200/630] w-full"
                aria-label="Share card preview"
              />
            </div>
            <div className="mt-2 space-y-0.5">
              <MenuItem
                icon={ImageDown}
                label="Download share card"
                hint="1200 × 630 PNG, ready for social"
                onClick={() => {
                  if (canvasRef.current) {
                    downloadShareCard(canvasRef.current, analysis);
                    toast.success("Share card downloaded");
                  }
                }}
              />
              <MenuItem
                icon={FileText}
                label="Export Markdown"
                hint="Full explanation as a .md file"
                onClick={() => {
                  downloadMarkdown(analysis);
                  toast.success("Markdown downloaded");
                }}
              />
              <MenuItem
                icon={FileDown}
                label="Export PDF"
                hint="Print-ready document"
                onClick={() => {
                  if (!exportPdf(analysis))
                    toast.error("Pop-up blocked — allow pop-ups to export PDF.");
                }}
              />
              <MenuItem
                icon={Copy}
                label="Copy to clipboard"
                hint="Markdown, ready to paste anywhere"
                onClick={copyMarkdown}
                done={copied}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
