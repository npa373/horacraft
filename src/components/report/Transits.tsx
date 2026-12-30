import { formatDegree, formatDate } from "@/lib/format";
import type { TransitReading } from "@/lib/reading";
import { Chevron } from "./Blocks";
import { useLang } from "../Lang";
import { SignCell } from "./PlanetCells";

/** ดาวจร: ดาวใหญ่สามดวง จุดเน้นของเดือน และตำแหน่งดาวทั้งหมดของวันนี้ */
export function Transits({ transits }: { transits: TransitReading }) {
  const { lang, t, n } = useLang();
  return (
    <div className="grid max-w-[42rem] gap-10">
      <p className="text-lg leading-[1.8]">{transits.month}</p>
      {transits.slow.map((slow) => (
        <article key={slow.planet}>
          <h3 className="text-xl">
            {n.planet(slow.planet)}{t("จร ภพ", " in your House of ")}{n.house(slow.house)}
          </h3>
          <p className="mt-1 text-[0.9375rem] leading-relaxed text-gold">{t("ราศี", "")}{n.sign(slow.sign)}{t(" ตั้งแต่ ", " since ")}{formatDate(slow.entered, lang)} · {n.houseMeaning(slow.house)}
          </p>
          <p className="mt-3">{slow.text}</p>
          <p className="mt-2 text-[0.9375rem] text-mist">{slow.theme}</p>
          {slow.upcoming.length > 0 && (
            <ul className="mt-3 grid gap-1 border-l-2 border-line pl-4 text-[0.9375rem]">
              {slow.upcoming.map((u) => (
                <li key={`${u.date.year}-${u.date.month}-${u.date.day}`}>
                  <span className="text-gold">{formatDate(u.date, lang)}</span> {u.retrograde ? t("ถอยกลับเข้า", "moves back into ") : t("ย้ายเข้า", "moves into ")}{t("ราศี", "")}{n.sign(u.sign)}{t(" ภพ", ", House of ")}{n.house(u.house)}
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
      <details className="group border-t border-line">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2.5 text-mist hover:text-ivory">
          <Chevron />{t("ตำแหน่งดาวจรทั้งหมดวันนี้", "All planet positions today")}</summary>
        <table className="w-full text-left text-[0.9375rem] tabular-nums">
          <thead className="text-mist">
            <tr className="border-b border-line">
              {[t("ดาว", "Planet"), t("ราศี", "Sign"), t("องศา", "Degree"), t("ภพของคุณ", "Your house")].map((h) => (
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
                  <span className={`mr-2 inline-block min-w-3 font-serif text-gold${lang === "en" ? " max-sm:hidden" : ""}`}>{n.mark(p.planet)}</span>
                  {n.planet(p.planet)}
                </th>
                <td className="py-2 pr-2">
                  <SignCell sign={p.sign} />
                </td>
                <td className="py-2 pr-2">{formatDegree(p.degree)}</td>
                <td className="py-2">{n.house(p.house)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">{t("ตำแหน่ง ณ เที่ยงวันที่ ", "Positions at noon on ")}{formatDate(transits.date, lang)}{t(" เวลาไทย คำนวณแบบนิรายนะ อายนางศะลาหิรี วันย้ายราศีจึงอาจต่างจากปฏิทินสุริยยาตร์", ", Thailand time. Sidereal zodiac, Lahiri ayanamsa, so sign-change dates may differ from the traditional Suriyayat calendar.")}</p>
      </details>
    </div>
  );
}
