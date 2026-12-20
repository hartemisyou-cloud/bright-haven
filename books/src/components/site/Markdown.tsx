import type { ReactNode } from "react";

import { NOT_PUBLISHED } from "@/lib/site";

// Minimal, safe renderer for policy text: "## " headings, "- " lists, paragraphs,
// **bold** and [label](/path-or-https-url) links. No raw HTML is ever injected.
function inline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)|\[not yet published\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyPrefix}-${i++}`;
    if (m[1] !== undefined) out.push(<strong key={key}>{inline(m[1], key)}</strong>);
    else if (m[2] !== undefined && m[3] !== undefined) {
      out.push(
        <a key={key} href={m[3]} className="underline decoration-brand decoration-2 underline-offset-4 hover:text-brand-ink">
          {m[2]}
        </a>,
      );
    } else {
      out.push(
        <span key={key} className="bg-secondary px-1 text-muted-foreground italic">
          {NOT_PUBLISHED}
        </span>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function Markdown({ text }: { text: string }) {
  const blocks = text
    .trim()
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className="max-w-prose space-y-4 leading-relaxed text-foreground/90">
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) {
          const title = block.slice(3).trim();
          return (
            <h2 key={i} id={slugify(title)} className="scroll-mt-28 pt-6 text-2xl font-medium text-foreground">
              {title}
            </h2>
          );
        }
        const lines = block.split("\n");
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="list-disc space-y-2 pl-5 marker:text-brand">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.slice(2), `${i}-${j}`)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {inline(block, String(i))}
          </p>
        );
      })}
    </div>
  );
}
