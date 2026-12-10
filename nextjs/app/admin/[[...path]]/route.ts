// /admin and its files (board.js, board.css). proxy.ts checks the Access login first; this checks again
// (deny by default), then serves the packed files from memory with a strict CSP. Nothing is in public/.
import { ADMIN_ASSETS } from "@/lib/server/admin-assets.gen";
import { adminFor, denied } from "@/lib/server/admin";
import { BOARD_CSP, harden } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  if (!(await adminFor(request))) return denied();
  const parts = (await params).path ?? [];
  const name = parts.length === 0 ? "index.html" : parts.join("/");
  const file = Object.hasOwn(ADMIN_ASSETS, name) ? ADMIN_ASSETS[name] : null;
  if (!file) return harden(new Response("No encontrado.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } }));
  return harden(new Response(file.body, { headers: { "Content-Type": file.type } }), { "Content-Security-Policy": BOARD_CSP });
}
