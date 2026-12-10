// DORMANT, OFF, imported nowhere (Sebastian dropped the offer 2026-12-10). Kept only so the rule can come back:
// sort pairs by frame price, highest first; every 2nd pair (index 1, 3, 5...) gets `percent` off its frame price.
export const OFFER = { enabled: false, percent: 20, label: "2do par 20% menos" } as const;

export function offerDiscounts(prices: readonly number[], config: { enabled: boolean; percent: number } = OFFER): number[] {
  const sorted = [...prices].sort((a, b) => b - a);
  return sorted.map((p, i) => (config.enabled && i % 2 === 1 ? Math.round(p * config.percent) / 100 : 0));
}
