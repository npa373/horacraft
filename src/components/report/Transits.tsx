import { HOUSES, PLANETS, SIGNS } from "@/lib/astrology";
import { formatDegree, formatThaiDate } from "@/lib/format";
import type { TransitReading } from "@/lib/reading";
import { Chevron } from "./Blocks";

/** ดาวจร: ดาวใหญ่สามดวง จุดเน้นของเดือน และตำแหน่งดาวทั้งหมดของวันนี้ */
export function Transits({ transits }: { transits: TransitReading }) {
  return (
    <div className="grid max-w-[42rem] gap-10">
      <p className="text-lg leading-[1.8]">{transits.month}</p>
      {transits.slow.map((t) => (
        <article key={t.planet}>
          <h3 className="text-xl">
            {PLANETS[t.planet].name}จร ภพ{HOUSES[t.house].name}
          </h3>
          <p className="mt-1 text-[0.9375rem] leading-relaxed text-gold">
            ราศี{SIGNS[t.sign].name} ตั้งแต่ {formatThaiDate(t.entered)} · {HOUSES[t.house].meaning}
          </p>
          <p className="mt-3">{t.text}</p>
          <p className="mt-2 text-[0.9375rem] text-mist">{t.theme}</p>
          {t.upcoming.length > 0 && (
            <ul className="mt-3 grid gap-1 border-l-2 border-line pl-4 text-[0.9375rem]">
              {t.upcoming.map((u) => (
                <li key={`${u.date.year}-${u.date.month}-${u.date.day}`}>
                  <span className="text-gold">{formatThaiDate(u.date)}</span> {u.retrograde ? "ถอยกลับเข้า" : "ย้ายเข้า"}
                  ราศี{SIGNS[u.sign].name} ภพ{HOUSES[u.house].name}
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
      <details className="group border-t border-line">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2.5 text-mist hover:text-ivory">
          <Chevron />
          ตำแหน่งดาวจรทั้งหมดวันนี้
        </summary>
        <table className="w-full text-left text-[0.9375rem] tabular-nums">
          <thead className="text-mist">
            <tr className="border-b border-line">
              {["ดาว", "ราศี", "องศา", "ภพของคุณ"].map((h) => (
                <th key={h} scope="col" className="py-2 pr-2 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transits.positions.map((p) => (
              <tr key={p.planet} className="border-b border-line">
                <th scope="row" className="py-2 pr-2 font-normal">
                  <span className="mr-2 inline-block w-3 font-serif text-gold">{PLANETS[p.planet].numeral}</span>
                  {PLANETS[p.planet].name}
                </th>
                <td className="py-2 pr-2">{SIGNS[p.sign].name}</td>
                <td className="py-2 pr-2">{formatDegree(p.degree)}</td>
                <td className="py-2">{HOUSES[p.house].name}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">
          ตำแหน่ง ณ เที่ยงวันที่ {formatThaiDate(transits.date)} เวลาไทย คำนวณแบบนิรายนะ อายนางศะลาหิรี
          วันย้ายราศีจึงอาจต่างจากปฏิทินสุริยยาตร์
        </p>
      </details>
    </div>
  );
}
