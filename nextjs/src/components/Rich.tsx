// Text with inline [label](/path) links, as written in src/data/guides.ts. `plain` strips them (JSON-LD, alt).
import Link from "next/link";

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
export const plain = (t: string) => t.replace(LINK, "$1");

export function Rich({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<Link key={m.index} href={m[2]}>{m[1]}</Link>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
