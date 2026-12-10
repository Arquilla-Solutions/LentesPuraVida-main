// Phase 1 placeholder for pages that are not built yet, so every live URL renders (no 404).
import type { ReactNode } from "react";
import { Button } from "./Button";
import { WaIcon } from "./Icons";
import { MESSAGES } from "@/lib/whatsapp";

export function Stub({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <div className="wrap stub">
      <h1>{title}</h1>
      <p className="lead max-w-2xl">{lead}</p>
      {children}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button href="/lentes">Ver lentes</Button>
        <Button wa={{ msg: MESSAGES.general, place: "stub" }} variant="tertiary"><WaIcon size={18} /> Escríbanos por WhatsApp</Button>
      </div>
    </div>
  );
}
