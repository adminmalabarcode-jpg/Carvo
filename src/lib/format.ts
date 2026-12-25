/** AED amounts: whole numbers stay whole (AED 459); anything with fils shows two decimals (AED 650.70). */
export function formatAed(n: number) {
  const whole = Math.abs(n - Math.round(n)) < 0.005;
  return `AED ${n.toLocaleString("en-AE", whole ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** "2027-01-08" as "8 Jan 2027". */
export function shortDate(iso: string) {
  return new Date(iso.slice(0, 10) + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
