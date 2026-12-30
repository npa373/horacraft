import { WESTERN_SIGNS, pillarHan, planetIn, type NatalChart } from "@/lib/astrology";
import type { SystemMode } from "@/lib/reading";
import { dayMasterTitle, lagnaTitle } from "@/lib/share/summary";
import { useLang } from "../Lang";
import { type Translate } from "@/lib/i18n";

const modesOf = (t: Translate): { id: SystemMode; label: string }[] => [
  { id: "thai", label: t("ไทย", "Thai") },
  { id: "western", label: t("สากล", "Western") },
  { id: "chinese", label: t("จีน (ปาจื้อ)", "Chinese (BaZi)") },
];

/** เทียบสามระบบไว้ด้านบนสุด และเป็นตัวสลับโหมดการอ่าน */
export function SystemCompare({
  chart,
  mode,
  onModeChange,
}: {
  chart: NatalChart;
  mode: SystemMode;
  onModeChange: (mode: SystemMode) => void;
}) {
  const { lang, t, n } = useLang();
  const { western, bazi } = chart;
  const pillars = [bazi.year, bazi.month, bazi.day, bazi.hour].flatMap((p) => (p ? pillarHan(p) : [])).join(" ");
  const rising = western.rising ? n.westernSign(western.rising.sign) : t("ยังไม่ทราบเวลาเกิด", "birth time unknown");

  return (
    <section aria-label={t("เทียบโหราศาสตร์ไทย สากล และจีน", "Compare Thai, Western and Chinese astrology")} className="border-b border-line bg-surface">
      <div className="shell py-8 md:py-10">
        <div className="grid gap-3 md:grid-cols-3 md:gap-5">
          <div className="border border-line bg-midnight px-5 py-4 md:p-5">
            <p className="text-[0.9375rem] text-gold">{t("โหราศาสตร์ไทย · นิรายนะ (Lahiri)", "Thai astrology · Sidereal (Lahiri)")}</p>
            <p className="mt-2 font-serif text-2xl">{lagnaTitle(chart, lang)}</p>
            <p className="mt-1 text-mist">{t("ราศีอาทิตย์แบบไทย ราศี", "Sun sign in the Thai system: ")}{n.sign(planetIn(chart, 1).sign)}</p>
          </div>
          <div className="border border-line bg-midnight px-5 py-4 md:p-5">
            <p className="text-[0.9375rem] text-gold">{t("โหราศาสตร์สากล · สายนะ (Tropical)", "Western astrology · Tropical")}</p>
            <p className="mt-2 font-serif text-2xl">Sun {n.westernSign(western.sun.sign)}</p>
            <p className="mt-1 text-mist">
              Moon {WESTERN_SIGNS[western.moon.sign].name} · Rising {rising}
            </p>
          </div>
          <div className="border border-line bg-midnight px-5 py-4 md:p-5">
            <p className="text-[0.9375rem] text-gold">{t("โหราศาสตร์จีน · ซื่อจู่ปาจื้อ (四柱八字)", "Chinese astrology · BaZi (四柱八字)")}</p>
            <p className="mt-2 font-serif text-2xl">{dayMasterTitle(chart, lang)}</p>
            <p className="mt-1 text-mist">{t("ปี", "Year of the ")}{n.animal(chart.bazi.year.branch)} · {pillars}
            </p>
          </div>
        </div>
        <p className="mt-5 max-w-[46rem] text-[0.9375rem] leading-relaxed text-mist">{t("ทำไมได้ผลต่างกัน: ระบบไทยอิงกลุ่มดาวจริงบนท้องฟ้า จึงถอยหลังจากระบบสากลราว 24° ส่วนระบบสากลอิงฤดูกาล โดยเริ่มราศีเมษที่จุดวสันตวิษุวัต ราศีของคนคนเดียวจึงมักต่างกันหนึ่งราศี ส่วนระบบจีนไม่ใช้ราศี แต่อ่านธาตุจากปี เดือน วัน และยามเกิด", "Why the results differ: the Thai system follows the actual constellations, so it sits about 24° behind the Western system. The Western system follows the seasons and starts Aries at the spring equinox, so the same person's sign often differs by one. The Chinese system does not use zodiac signs; it reads the elements of the year, month, day and hour of birth.")}</p>
        <div className="mt-7 flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:items-center">
          <span className="text-mist">{t("อ่านคำทำนายแบบ", "Read my chart in")}</span>
          <div className="grid grid-cols-3 rounded border border-[#4a5468] p-1">
            {modesOf(t).map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onModeChange(m.id)}
                  className={`min-h-11 rounded px-3 text-[0.9375rem] transition-colors ${
                    active ? "bg-gold text-midnight" : "text-mist hover:text-ivory"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
