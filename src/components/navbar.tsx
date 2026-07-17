import { History, Languages, Moon } from "lucide-react";

import { Button } from "@/components/ui/button";

/* lucide-react no longer ships brand icons, so the GitHub mark is inlined */
function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.75 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.58.23 2.75.12 3.04.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.67.41.36.78 1.05.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function Navbar({ onOpenHistory }: { onOpenHistory: () => void }) {
  return (
    <header className="glass-bar sticky top-0 z-50 border-b border-[color:rgba(var(--overlay),0.06)]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_20px_-4px_rgba(99,102,241,0.7)]">
            <Languages className="size-4 text-white" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold tracking-tight text-zinc-50">
              Bloomberg
            </span>
            <span className="text-gradient text-[15px] font-semibold tracking-tight">
              Simplified
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onOpenHistory}>
            <History />
            <span className="hidden sm:inline">History</span>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a
              href="https://github.com/sweatypenguin624/bloombergsimplified"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubIcon />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </Button>
          <div className="h-4 w-px bg-[color:rgba(var(--overlay),0.08)]" aria-hidden />
          <div className="flex h-8 items-center gap-2 rounded-lg border border-[color:rgba(var(--overlay),0.08)] bg-[color:rgba(var(--overlay),0.04)] px-3 text-[13px] text-zinc-400">
            <Moon className="size-3.5 text-indigo-300" />
            <span className="hidden sm:inline">Dark</span>
          </div>
        </div>
      </div>
    </header>
  );
}
