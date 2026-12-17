// GET /api/admin/meta: the lists the board needs, from the same source as the checkout. Port of ../functions/api/admin/meta.ts.
import { guardAdminApi } from "@/lib/server/admin";
import { harden, json } from "@/lib/server/http";
import { STATUSES } from "@/lib/server/validate";
import { EXTRAS, LENSES } from "@/lib/store";
import { PROVINCES } from "@/lib/provinces";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const gate = await guardAdminApi(request);
  if (gate instanceof Response) return gate;
  return harden(json({
    ok: true,
    statuses: STATUSES,
    provinces: PROVINCES,
    lenses: Object.fromEntries(LENSES.map((l) => [l.id, l.label])),
    extras: Object.fromEntries(EXTRAS.map((e) => [e.id, e.label])),
  }));
}
