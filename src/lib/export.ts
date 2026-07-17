import type { Analysis } from "@/lib/analysis";

/* ---------- Markdown ---------- */

export function buildMarkdown(analysis: Analysis): string {
  const lines: string[] = [
    `# ${analysis.title}`,
    "",
    `> ${analysis.one_sentence_summary}`,
    "",
    `**Verdict:** ${analysis.bullish_or_bearish} · ${analysis.confidence}/100 confidence`,
    "",
    "## What happened",
    "",
    analysis.what_happened,
    "",
    "## Why it matters",
    "",
    analysis.why_it_matters,
  ];

  if (analysis.important_numbers.length) {
    lines.push("", "## Important numbers", "", "| Metric | Value | Change |", "| --- | --- | --- |");
    for (const n of analysis.important_numbers)
      lines.push(`| ${n.label || "—"} | ${n.value} | ${n.change ?? "—"} |`);
  }

  if (analysis.key_financial_terms.length) {
    lines.push("", "## Key financial terms", "");
    for (const t of analysis.key_financial_terms)
      lines.push(`- **${t.term}** — ${t.meaning}`);
  }

  lines.push("", "## Explain like I'm 15", "", analysis.explain_like_im_15);

  if (analysis.who_benefits.length) {
    lines.push("", "## Who benefits", "");
    for (const w of analysis.who_benefits) lines.push(`- ${w}`);
  }
  if (analysis.who_gets_hurt.length) {
    lines.push("", "## Who gets hurt", "");
    for (const w of analysis.who_gets_hurt) lines.push(`- ${w}`);
  }

  lines.push("", "---", "", "*Simplified by Bloomberg for Humans — AI-generated, not financial advice.*", "");
  return lines.join("\n");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "explanation";

export function downloadMarkdown(analysis: Analysis) {
  downloadBlob(
    new Blob([buildMarkdown(analysis)], { type: "text/markdown;charset=utf-8" }),
    `${slugify(analysis.title)}.md`
  );
}

/* ---------- PDF (via the browser's print dialog) ---------- */

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function exportPdf(analysis: Analysis): boolean {
  const w = window.open("", "_blank", "width=840,height=1000");
  if (!w) return false;

  const list = (items: string[]) =>
    `<ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;

  w.document.write(`<!doctype html><html><head><meta charset="utf-8">
<title>${escapeHtml(analysis.title)}</title>
<style>
  body { font: 15px/1.65 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; color: #18181b; max-width: 680px; margin: 48px auto; padding: 0 24px; }
  h1 { font-size: 26px; line-height: 1.25; margin: 0 0 4px; letter-spacing: -0.02em; }
  h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.06em; color: #52525b; margin: 28px 0 8px; }
  p { margin: 0 0 12px; }
  .tldr { color: #3f3f46; font-style: italic; margin-bottom: 6px; }
  .verdict { display: inline-block; font-weight: 600; border: 1.5px solid; border-radius: 999px; padding: 3px 12px; font-size: 13px; margin: 8px 0 4px; }
  .bullish { color: #047857; border-color: #047857; }
  .bearish { color: #be123c; border-color: #be123c; }
  .neutral { color: #52525b; border-color: #52525b; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { text-align: left; padding: 7px 10px; border-bottom: 1px solid #e4e4e7; }
  th { color: #52525b; font-weight: 500; }
  ul { margin: 0; padding-left: 20px; }
  li { margin-bottom: 6px; }
  dt { font-weight: 600; margin-top: 10px; }
  dd { margin: 2px 0 0 0; color: #3f3f46; }
  footer { margin-top: 36px; padding-top: 12px; border-top: 1px solid #e4e4e7; color: #71717a; font-size: 12px; }
</style></head><body>
<h1>${escapeHtml(analysis.title)}</h1>
<p class="tldr">${escapeHtml(analysis.one_sentence_summary)}</p>
<span class="verdict ${analysis.bullish_or_bearish.toLowerCase()}">${analysis.bullish_or_bearish} · ${analysis.confidence}/100 confidence</span>
<h2>What happened</h2><p>${escapeHtml(analysis.what_happened)}</p>
<h2>Why it matters</h2><p>${escapeHtml(analysis.why_it_matters)}</p>
${
  analysis.important_numbers.length
    ? `<h2>Important numbers</h2><table><tr><th>Metric</th><th>Value</th><th>Change</th></tr>${analysis.important_numbers
        .map(
          (n) =>
            `<tr><td>${escapeHtml(n.label || "—")}</td><td><strong>${escapeHtml(n.value)}</strong></td><td>${escapeHtml(n.change ?? "—")}</td></tr>`
        )
        .join("")}</table>`
    : ""
}
${
  analysis.key_financial_terms.length
    ? `<h2>Key financial terms</h2><dl>${analysis.key_financial_terms
        .map((t) => `<dt>${escapeHtml(t.term)}</dt><dd>${escapeHtml(t.meaning)}</dd>`)
        .join("")}</dl>`
    : ""
}
<h2>Explain like I'm 15</h2><p>${escapeHtml(analysis.explain_like_im_15)}</p>
${analysis.who_benefits.length ? `<h2>Who benefits</h2>${list(analysis.who_benefits)}` : ""}
${analysis.who_gets_hurt.length ? `<h2>Who gets hurt</h2>${list(analysis.who_gets_hurt)}` : ""}
<footer>Simplified by Bloomberg for Humans — AI-generated, not financial advice.</footer>
<script>window.onload = () => setTimeout(() => window.print(), 150);</script>
</body></html>`);
  w.document.close();
  return true;
}

/* ---------- Share card (1200×630 canvas → PNG) ---------- */

const SENTIMENT_COLORS: Record<string, { fill: string; stroke: string; text: string; arrow: string }> = {
  Bullish: { fill: "rgba(16,185,129,0.14)", stroke: "rgba(16,185,129,0.45)", text: "#6ee7b7", arrow: "▲" },
  Bearish: { fill: "rgba(244,63,94,0.14)", stroke: "rgba(244,63,94,0.45)", text: "#fda4af", arrow: "▼" },
  Neutral: { fill: "rgba(161,161,170,0.14)", stroke: "rgba(161,161,170,0.45)", text: "#d4d4d8", arrow: "◆" },
};

const FONT = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const attempt = line ? `${line} ${word}` : word;
    if (ctx.measureText(attempt).width <= maxWidth) {
      line = attempt;
    } else {
      if (line) lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines && words.join(" ") !== lines.join(" "))
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
  return lines;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawShareCard(canvas: HTMLCanvasElement, analysis: Analysis) {
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background
  ctx.fillStyle = "#0a0a0e";
  ctx.fillRect(0, 0, W, H);
  let glow = ctx.createRadialGradient(W / 2, -80, 0, W / 2, -80, 620);
  glow.addColorStop(0, "rgba(99,102,241,0.28)");
  glow.addColorStop(1, "rgba(99,102,241,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  glow = ctx.createRadialGradient(W - 100, H + 60, 0, W - 100, H + 60, 480);
  glow.addColorStop(0, "rgba(139,92,246,0.18)");
  glow.addColorStop(1, "rgba(139,92,246,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Border
  roundedRect(ctx, 3, 3, W - 6, H - 6, 28);
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Logo mark + wordmark
  const logoGrad = ctx.createLinearGradient(64, 56, 116, 108);
  logoGrad.addColorStop(0, "#6366f1");
  logoGrad.addColorStop(1, "#8b5cf6");
  roundedRect(ctx, 64, 56, 52, 52, 14);
  ctx.fillStyle = logoGrad;
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 30px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText("✦", 76, 84);

  ctx.font = `600 30px ${FONT}`;
  ctx.fillStyle = "#fafafa";
  ctx.fillText("Bloomberg", 136, 84);
  const bw = ctx.measureText("Bloomberg").width;
  ctx.fillStyle = "#a5b4fc";
  ctx.fillText("for Humans", 136 + bw + 10, 84);

  // Verdict pill
  const meta = SENTIMENT_COLORS[analysis.bullish_or_bearish] ?? SENTIMENT_COLORS.Neutral;
  const pillLabel = `${meta.arrow}  ${analysis.bullish_or_bearish}  ·  ${analysis.confidence}/100`;
  ctx.font = `600 24px ${FONT}`;
  const pillW = ctx.measureText(pillLabel).width + 48;
  roundedRect(ctx, 64, 160, pillW, 48, 24);
  ctx.fillStyle = meta.fill;
  ctx.fill();
  ctx.strokeStyle = meta.stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = meta.text;
  ctx.fillText(pillLabel, 64 + 24, 160 + 25);

  // Title
  ctx.font = `650 54px ${FONT}`;
  ctx.fillStyle = "#fafafa";
  const titleLines = wrapText(ctx, analysis.title, W - 128, 2);
  titleLines.forEach((line, i) => ctx.fillText(line, 64, 268 + i * 66));
  const afterTitle = 268 + titleLines.length * 66;

  // Summary
  ctx.font = `400 26px ${FONT}`;
  ctx.fillStyle = "#9ca3af";
  const summaryLines = wrapText(ctx, analysis.one_sentence_summary, W - 128, 2);
  summaryLines.forEach((line, i) => ctx.fillText(line, 64, afterTitle + 18 + i * 38));

  // Numbers row
  const numbers = analysis.important_numbers.slice(0, 3);
  const baseY = 500;
  numbers.forEach((n, i) => {
    const x = 64 + i * 368;
    ctx.font = `650 42px ${FONT}`;
    ctx.fillStyle = "#fafafa";
    ctx.fillText(n.value, x, baseY);
    ctx.font = `400 20px ${FONT}`;
    ctx.fillStyle = "#71717a";
    ctx.fillText(
      wrapText(ctx, n.label || (n.change ?? ""), 330, 1)[0] ?? "",
      x,
      baseY + 36
    );
    if (n.label && n.change) {
      ctx.fillStyle = n.change.trim().startsWith("-") || n.change.trim().startsWith("−") ? "#fda4af" : "#34d399";
      ctx.fillText(wrapText(ctx, n.change, 330, 1)[0] ?? "", x, baseY + 64);
    }
  });

  // Footer
  ctx.font = `400 19px ${FONT}`;
  ctx.fillStyle = "#52525b";
  ctx.fillText("Simplified by AI — not financial advice", 64, H - 44);
}

export function downloadShareCard(canvas: HTMLCanvasElement, analysis: Analysis) {
  drawShareCard(canvas, analysis);
  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, `${slugify(analysis.title)}-card.png`);
  }, "image/png");
}
