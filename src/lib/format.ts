/** AED amounts: whole numbers stay whole (AED 459); anything with fils shows two decimals (AED 650.70). */
export function formatAed(n: number) {
  const whole = Math.abs(n - Math.round(n)) < 0.005;
  return `AED ${n.toLocaleString("en-AE", whole ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
