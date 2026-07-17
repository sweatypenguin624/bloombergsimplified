import type { Analysis } from "@/lib/analysis";

export interface HistoryEntry {
  id: string;
  createdAt: string;
  text: string;
  analysis: Analysis;
}

const KEY = "bfh-history-v1";
const MAX_ENTRIES = 30;

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(entries: HistoryEntry[]): HistoryEntry[] {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    // Quota exceeded — drop oldest entries until it fits (or give up)
    for (let keep = entries.length - 1; keep > 0; keep--) {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(entries.slice(0, keep)));
        return entries.slice(0, keep);
      } catch {
        /* keep shrinking */
      }
    }
  }
  return entries;
}

export function addToHistory(text: string, analysis: Analysis): HistoryEntry[] {
  const entries = loadHistory().filter((e) => e.text !== text);
  const entry: HistoryEntry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    text,
    analysis,
  };
  return persist([entry, ...entries].slice(0, MAX_ENTRIES));
}

export function removeFromHistory(id: string): HistoryEntry[] {
  return persist(loadHistory().filter((e) => e.id !== id));
}

export function clearHistory(): HistoryEntry[] {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  return [];
}
