export const getEffectiveTaxRate = (
  baseTaxRate: number,
  applyPsrPenalty: boolean,
) => {
  if (!applyPsrPenalty) return baseTaxRate;

  return Number((baseTaxRate * 1.5).toPrecision(15));
};
