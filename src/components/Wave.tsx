import { cn } from "@/lib/utils";

/** Decorative two-layer ocean wave; the front layer takes the current text colour, the back layer the turquoise. */
export function Wave({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 1440 60" preserveAspectRatio="none" className={cn("pointer-events-none block w-full", className)}>
      <path className="fill-secondary" d="M0 0h1440v22c-160 30-320 34-480 14S640 6 480 22 160 54 0 30Z" />
      <path fill="currentColor" d="M0 0h1440v10c-180 26-340 26-500 10S620 0 460 12 140 38 0 18Z" />
    </svg>
  );
}
