import { CartPage } from "@/components/cart/CartPage";

export const metadata = {
  title: "Su carrito",
  description: "Los lentes que escogió. Una persona le cotiza el total por WhatsApp según su receta.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/carrito" },
};

export default function Page() {
  return (
    <div className="wrap page">
      <header className="page-head">
        <h1>Su carrito</h1>
        <p className="lead">Revise sus lentes. El precio que ve es sin graduación; una persona le cotiza el total por WhatsApp.</p>
      </header>
      <CartPage />
    </div>
  );
}
