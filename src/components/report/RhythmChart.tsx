"use client";

import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatAge } from "@/lib/format";
import type { RhythmPoint } from "@/lib/reading";
import { useLang } from "../Lang";

const MIN = 0;
const MAX = 100;
const BAND_EDGES = [21, 31, 41, 51, 61];

/** เส้นโค้งผ่านทุกจุดโดยไม่แกว่งเกินค่าจริง (monotone cubic) */
function smoothPath(points: { x: number; y: number }[]): string {
  const n = points.length;
  const slope = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x));
  const tangent = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < n; i++) {
    const [p, q] = [points[i - 1], points[i]];
    const dx = (q.x - p.x) / 3;
    d += `C${p.x + dx} ${p.y + tangent[i - 1] * dx} ${q.x - dx} ${q.y - tangent[i] * dx} ${q.x} ${q.y}`;
  }
  return d;
}

export function RhythmChart({ points, age }: { points: readonly RhythmPoint[]; age: number }) {
  const { lang, t, n: names } = useLang();
  const end = points[points.length - 1].endAge > 95 ? 108 : 90;
  const nowIndex = Math.max(0, points.findIndex((p) => age >= p.startAge && age < p.endAge));
  const [picked, setPicked] = useState<number | null>(null);
  const index = picked ?? nowIndex;
  const point = points[index];

  const xOf = (a: number) => (Math.min(a, end) / end) * 100;
  const yOf = (score: number) => 100 - ((score - MIN) / (MAX - MIN)) * 100;
  const midOf = (p: RhythmPoint) => (p.startAge + Math.min(p.endAge, end)) / 2;

  const line = useMemo(() => {
    const at = (a: number, score: number) => ({ x: (a / end) * 100, y: 100 - score });
    return smoothPath([
      at(0, points[0].score),
      ...points.map((p) => at((p.startAge + Math.min(p.endAge, end)) / 2, p.score)),
      at(end, points[points.length - 1].score),
    ]);
  }, [points, end]);

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const a = Math.max(0, Math.min(end - 0.01, ((e.clientX - box.left) / box.width) * end));
    const i = points.findIndex((p) => a >= p.startAge && a < p.endAge);
    if (i >= 0) setPicked(i);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    e.preventDefault();
    setPicked(Math.max(0, Math.min(points.length - 1, index + step)));
  };

  const marker = { left: `${xOf(midOf(point))}%`, top: `${yOf(point.score)}%` };
  const isNow = index === nowIndex;

  return (
    <figure>
      <figcaption className="text-xl font-medium font-serif">{t("เส้นจังหวะชีวิต", "Life rhythm")}</figcaption>
      <p className="mt-1 min-h-14 text-[0.9375rem] leading-relaxed text-mist" aria-live="polite">
        <span className="font-medium text-ivory">{t("ระดับ ", "Level ")}{point.score}</span>{" "}
        {isNow ? t("ปัจจุบัน ", "Now, ") : ""}{t("อายุ ", "age ")}{formatAge(point.startAge, lang)}{t(" ถึง ", " to ")}{formatAge(point.endAge, lang)} ·{" "}
        {names.planet(point.planet)}{t("เสวย ", " ruling, ")}{names.planet(point.sub)}{t("แทรก", " sub-period")}</p>

      <div className="mt-3 pl-7">
        <div
          role="application"
          aria-label={t("กราฟจังหวะชีวิตตามอายุ ใช้ลูกศรซ้ายขวาเพื่อดูทีละช่วง", "Life rhythm chart by age. Use the left and right arrow keys to move between periods.")}
          tabIndex={0}
          className="relative h-48 touch-pan-y md:h-56"
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={(e) => e.pointerType === "mouse" && setPicked(null)}
          onKeyDown={onKeyDown}
        >
          {[100, 0].map((v) => (
            <div key={v} className="absolute inset-x-0 h-px bg-line" style={{ top: `${yOf(v)}%` }}>
              <span className="absolute right-full mr-2 -translate-y-1/2 text-sm text-mist tabular-nums">{v}</span>
            </div>
          ))}
          {BAND_EDGES.map((a) => (
            <div key={a} className="absolute inset-y-0 w-px bg-line" style={{ left: `${xOf(a)}%` }} />
          ))}
          <div
            className="absolute inset-x-0 border-t-[1.5px] border-dashed border-[#6d778c]"
            style={{ top: `${yOf(50)}%` }}
          >
            <span className="absolute right-full mr-2 -translate-y-1/2 text-sm text-mist tabular-nums">50</span>
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            <path d={`${line}L100 100L0 100Z`} fill="var(--color-gold)" fillOpacity={0.1} />
            <path
              d={line}
              fill="none"
              stroke="var(--color-gold)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="absolute inset-y-0 w-px bg-ivory/60" style={{ left: marker.left }} />
          <div
            className="absolute size-3.5 -translate-1/2 rounded-full border-2 border-midnight bg-gold"
            style={marker}
          />
        </div>
        <div className="relative mt-2 h-6 text-sm text-mist tabular-nums" aria-hidden="true">
          {[0, ...BAND_EDGES, end].map((a) => (
            <span
              key={a}
              className={`absolute ${a === 0 ? "" : a === end ? "-translate-x-full" : "-translate-x-1/2"}`}
              style={{ left: `${xOf(a)}%` }}
            >
              {a}
            </span>
          ))}
        </div>
        <p className="text-center text-sm text-mist">{t("อายุ (ปี)", "Age (years)")}</p>
      </div>
      <p className="mt-4 text-[0.9375rem] leading-relaxed text-mist">{t("เส้นประที่ระดับ 50 คือค่าเฉลี่ยตลอดชีวิตของดวงคุณเอง ตัวเลขมาจากการถ่วงน้ำหนักของ HoraCraft จากมาตรฐานดาว ภพ ภูมิทักษา และคู่ดาว จึงใช้ดูว่าช่วงไหนแรงหรือเบากว่าปกติของคุณ ไม่ใช้เทียบกับดวงคนอื่น", "The dashed line at 50 is the lifetime average of your own chart. The numbers are HoraCraft's weighting of planetary dignity, houses, Thaksa positions and planet pairs, so use them to see which periods are stronger or lighter than usual for you, not to compare with other people.")}</p>
    </figure>
  );
}
