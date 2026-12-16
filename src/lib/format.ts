export function formatAed(n: number) {
  return `AED ${n.toLocaleString("en-AE", { maximumFractionDigits: 2 })}`;
}
