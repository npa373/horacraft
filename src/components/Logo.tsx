import { LOGO } from "@/lib/logo";

export function LogoMark({ className = "size-10" }: { className?: string }) {
  const { orbit, star } = LOGO;
  return (
    <svg
      viewBox={`0 0 ${LOGO.size} ${LOGO.size}`}
      className={className}
      fill="none"
      stroke="var(--color-gold)"
      strokeWidth={LOGO.stroke}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={LOGO.letter} />
      <circle cx={orbit.cx} cy={orbit.cy} r={orbit.r} />
      <circle
        cx={star.cx}
        cy={star.cy}
        r={star.r}
        fill="var(--color-gold)"
        stroke="var(--color-midnight)"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark className="size-9" />
      <span className="font-serif text-xl font-medium tracking-tight">HoraCraft</span>
    </span>
  );
}
