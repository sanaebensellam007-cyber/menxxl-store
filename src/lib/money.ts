export const toCents = (n: number) => Math.round(n * 100);
export const fmtCents = (c: number) => `$${(c / 100).toFixed(2)}`;
