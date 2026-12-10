// /checkout. Dynamic so the Turnstile site key comes from the Worker env: the real key in wrangler.jsonc,
// Cloudflare's test key from .dev.vars locally.
import { env } from "cloudflare:workers";
import { Checkout } from "@/components/checkout/Checkout";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Confirmar pedido",
  description: "Confirme su pedido de lentes recetados. Una persona le cotiza el total por WhatsApp; no se cobra nada aquí.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/checkout" },
};

export default function Page() {
  return (
    <div className="wrap page">
      <header className="page-head">
        <h1>Confirme su pedido</h1>
        <p className="lead">Tres pasos cortos. No se cobra nada aquí: una persona le manda el precio total por WhatsApp.</p>
      </header>
      <Checkout tsKey={env.TURNSTILE_SITE_KEY ?? ""} />
    </div>
  );
}
