import { Confirmation } from "@/components/checkout/Confirmation";

export const metadata = {
  title: "Pedido recibido",
  description: "Recibimos su pedido. Una persona le cotiza el total por WhatsApp.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/pedido-recibido" },
};

export default function Page() {
  return <div className="wrap page"><Confirmation /></div>;
}
