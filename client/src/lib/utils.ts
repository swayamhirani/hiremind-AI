export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatPercent(value?: number, digits = 0) {
  if (typeof value !== "number" || Number.isNaN(value)) return "0%";
  return `${value.toFixed(digits)}%`;
}

export function scoreTone(score = 0) {
  if (score >= 80) return "text-emerald-300";
  if (score >= 60) return "text-cyan-300";
  if (score >= 40) return "text-amber-300";
  return "text-rose-300";
}
