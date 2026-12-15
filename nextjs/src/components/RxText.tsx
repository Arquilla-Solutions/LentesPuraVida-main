// A receta summary ("OD ... · OI ... · DP 63") shown one eye per line, each line kept whole, so a value never
// breaks away from its eye ("OI / -1.00"). Plain text like "Foto por WhatsApp" renders as is.
export function RxText({ text }: { text: string }) {
  const parts = text.split(" · ");
  if (parts.length < 2) return <>{text}</>;
  return <span className="rx-lines">{parts.map((p) => <span key={p} className="rx-line">{p}</span>)}</span>;
}

/** "a · b · c" for display: each "·" stays at the end of a line, never at the start of the next one. */
export const keepDots = (s: string) => s.replaceAll(" · ", " · ");
