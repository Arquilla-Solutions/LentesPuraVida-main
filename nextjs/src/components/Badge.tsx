import type { ReactNode } from "react";
export function Badge({ tone = "plain", children }: { tone?: "plain" | "save" | "ink"; children: ReactNode }) {
  return <span className={`badge${tone === "plain" ? "" : ` badge--${tone}`}`}>{children}</span>;
}
