// /admin. PHASE 1 SPIKE: proves the page is guarded (middleware + this check) and reads local D1.
// Phase 2 ports the order board from ../admin (plain JS today) into this route.
import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { adminIdentity } from "@/lib/server/access";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pedidos", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const h = await headers();
  const host = h.get("host") ?? "invalid.local";
  const who = await adminIdentity(new Request(`https://${host}/admin`, { headers: h }), env).catch(() => null);
  if (!who) {
    return <main style={{ padding: 24, fontFamily: "system-ui" }}><p>Acceso denegado.</p></main>;
  }
  const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM orders").first<{ n: number }>();
  return (
    <main style={{ padding: 24, fontFamily: "system-ui" }}>
      <h1>Pedidos</h1>
      <p>Sesión: {who}. Pedidos en la base local: {n?.n ?? 0}.</p>
      <p>El tablero completo llega en la fase 2.</p>
    </main>
  );
}
