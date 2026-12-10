// Section shell and the heading block every section opens with (h2 + optional lead + optional action).
import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Section({ id, tone = "paper", labelledBy, className = "", children }: {
  id?: string; tone?: "paper" | "cream"; labelledBy?: string; className?: string; children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`section${tone === "cream" ? " section--cream" : ""} ${className}`}>
      <div className="wrap">{children}</div>
    </section>
  );
}

export function SectionHead({ id, title, lead, kicker, action, align = "left" }: {
  id: string; title: ReactNode; lead?: ReactNode; kicker?: string; action?: ReactNode; align?: "left" | "center" | "row";
}) {
  const cls = align === "center" ? "section-head section-head--center" : align === "row" ? "section-head section-head--row" : "section-head";
  return (
    <Reveal className={cls}>
      <div className="grid gap-3">
        {kicker && <p className="kicker">{kicker}</p>}
        <h2 id={id}>{title}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {action}
    </Reveal>
  );
}
