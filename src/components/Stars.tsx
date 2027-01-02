import { Star } from "lucide-react";

export function Stars({ value, label }: { value: number | null; label: string }) {
  const v = value ?? 0;
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-0.5 text-star">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} aria-hidden="true" className={`size-5 ${i <= Math.round(v) ? "fill-current" : ""}`} />
      ))}
    </span>
  );
}
