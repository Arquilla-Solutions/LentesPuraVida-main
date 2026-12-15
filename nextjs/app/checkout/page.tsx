// /checkout. Dynamic so the Turnstile site key comes from the Worker env: the real key in wrangler.jsonc,
// Cloudflare's test key from .dev.vars locally. Minimal chrome like EyeBuyDirect's checkout: the
// [data-checkout] marker hides the promo bar, the main header and the footer (globals.css), and this page
// shows only the logo and "Volver al carrito".
import Link from "next/link";
import { env } from "cloudflare:workers";
import { Checkout } from "@/components/checkout/Checkout";
import { ChevronIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Confirmar pedido",
  description: "Confirme su pedido de lentes recetados. Una persona le cotiza el total por WhatsApp; no se cobra nada aquí.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/checkout" },
};

export default function Page() {
  return (
    <div className="co-shell" data-checkout>
      <header className="co-top">
        <div className="wrap co-top-inner">
          <Link href="/" className="site-logo" aria-label="Lentes Pura Vida, inicio"><img src="/logo.svg" alt="" width={126} height={34} /></Link>
          <Link href="/carrito" className="co-back"><ChevronIcon dir="left" size={18} /> Volver al carrito</Link>
        </div>
      </header>
      <div className="wrap page">
        <h1 className="co-title">Confirme su pedido</h1>
        <Checkout tsKey={env.TURNSTILE_SITE_KEY ?? ""} />
      </div>
    </div>
  );
}
