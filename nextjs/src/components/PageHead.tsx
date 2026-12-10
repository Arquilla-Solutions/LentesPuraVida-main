// Content page heading: breadcrumbs, one h1, a lead line, and the BreadcrumbList JSON-LD.
import Link from "next/link";
import type { ReactNode } from "react";
import { breadcrumbJsonLd } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "./JsonLd";

export function PageHead({ title, lead, path, crumb, children }: { title: string; lead: ReactNode; path: string; crumb: string; children?: ReactNode }) {
  return (
    <header className="wrap page-intro">
      <nav className="crumbs" aria-label="Ruta"><ol><li><Link href="/">Inicio</Link></li><li><span aria-current="page">{crumb}</span></li></ol></nav>
      <div className="page-head">
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
      </div>
      {children}
      <JsonLd data={breadcrumbJsonLd(SITE_URL, [{ name: "Inicio", path: "/" }, { name: crumb, path }])} />
    </header>
  );
}
