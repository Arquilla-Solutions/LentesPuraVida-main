import { Stub } from "@/components/Stub";
export const metadata = { title: "Página no encontrada", robots: { index: false, follow: false } };
export default function NotFound() {
  return <Stub title="No encontramos esta página" lead="Puede que el enlace haya cambiado. Vea todos los lentes o escríbanos y le ayudamos." />;
}
