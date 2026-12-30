import type { ReactNode } from "react";
import { SIGNS } from "@/lib/astrology/constants";
import {
  WHEEL,
  longitudeAngle,
  placeMarks,
  polar,
  sectorPath,
  signAngle,
  type WheelPlanet,
} from "@/lib/wheel";
import { useLang } from "./Lang";

interface Props {
  planets: readonly WheelPlanet[];
  lagna?: { sign: number; degree: number } | null;
  selected?: number | null;
  onSelect?: (sign: number) => void;
  /** คำอธิบายสำหรับโปรแกรมอ่านหน้าจอ */
  label: string;
  /** เนื้อหากลางวง */
  children?: ReactNode;
  className?: string;
}

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

export function NatalWheel({
  planets,
  lagna = null,
  selected = null,
  onSelect,
  label,
  children,
  className = "",
}: Props) {
  const { n } = useLang();
  const { center, outer, signInner, hub, size } = WHEEL;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      className={`wheel-draw block w-full ${className}`}
      fill="none"
    >
      {lagna && (
        <path d={sectorPath(lagna.sign, hub, outer)} fill="var(--color-gold)" fillOpacity={0.1} />
      )}
      {selected !== null && (
        <path d={sectorPath(selected, hub, outer)} fill="var(--color-ivory)" fillOpacity={0.08} />
      )}

      <g stroke="#6d778c" strokeWidth={1}>
        {SIGNS.map((_, i) => {
          const a = polar(hub, signAngle(i) - 15);
          const b = polar(outer, signAngle(i) - 15);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
        {TICKS.map((deg) => {
          const a = polar(outer, longitudeAngle(deg));
          const b = polar(outer + (deg % 30 === 0 ? 8 : 4), longitudeAngle(deg));
          return <line key={deg} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeOpacity={0.7} />;
        })}
      </g>

      <g stroke="var(--color-gold)" strokeWidth={1.25}>
        {[outer, signInner, hub].map((r) => (
          <circle key={r} className="ring" cx={center} cy={center} r={r} pathLength={1} />
        ))}
      </g>

      {/* ตำแหน่งจริงของดาวตามองศา */}
      {planets.map((p) => {
        const dot = polar(outer, longitudeAngle(p.sign * 30 + p.degree));
        return (
          <circle
            key={p.planet}
            cx={dot.x}
            cy={dot.y}
            r={3}
            fill="var(--color-ivory)"
            stroke="var(--color-midnight)"
            strokeWidth={1.5}
          />
        );
      })}
      {lagna && (
        <line
          {...(() => {
            const angle = longitudeAngle(lagna.sign * 30 + lagna.degree);
            const a = polar(outer - 1, angle);
            const b = polar(outer + 11, angle);
            return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
          })()}
          stroke="var(--color-gold)"
          strokeWidth={3}
        />
      )}

      <g textAnchor="middle" className="font-sans">
        {SIGNS.map((sign, i) => {
          const pos = polar((outer + signInner) / 2, signAngle(i));
          const isLagna = lagna?.sign === i;
          return (
            <text
              key={sign.name}
              x={pos.x}
              y={pos.y + 4.5}
              fontSize={13}
              fontWeight={isLagna ? 600 : 400}
              fill={isLagna ? "var(--color-gold)" : "var(--color-mist)"}
            >
              {n.signShort(i)}
            </text>
          );
        })}
      </g>

      <g textAnchor="middle" className="font-serif">
        {placeMarks(planets, lagna, n).map((m) => (
          <text
            key={m.key}
            x={m.x}
            y={m.y + 7}
            fontSize={n.markSize}
            fontWeight={m.isLagna ? 700 : 500}
            fill={m.isLagna ? "var(--color-gold)" : "var(--color-ivory)"}
          >
            {m.label}
          </text>
        ))}
      </g>

      {children}

      {onSelect &&
        SIGNS.map((sign, i) => (
          <path
            key={sign.name}
            d={sectorPath(i, hub, outer)}
            fill="transparent"
            className="cursor-pointer hover:fill-ivory/5"
            onClick={() => onSelect(i)}
          />
        ))}
    </svg>
  );
}
