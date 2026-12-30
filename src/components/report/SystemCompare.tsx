import { BRANCHES, SIGNS, WESTERN_SIGNS, pillarHan, type NatalChart } from "@/lib/astrology";
import type { SystemMode } from "@/lib/reading";
import { dayMasterTitle, thaiSunSign, westernSignLabel } from "@/lib/share/summary";

const MODES: readonly { id: SystemMode; label: string }[] = [
  { id: "thai", label: "ไทย" },
  { id: "western", label: "สากล" },
  { id: "chinese", label: "จีน (ปาจื้อ)" },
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
  const { western, bazi } = chart;
  const pillars = [bazi.year, bazi.month, bazi.day, bazi.hour].flatMap((p) => (p ? pillarHan(p) : [])).join(" ");
  const thaiLagna =
    chart.lagna.source === "ascendant"
      ? `ลัคนาราศี${SIGNS[chart.lagna.sign].name}`
      : `ราศีเกิด${SIGNS[chart.lagna.sign].name}`;
  const rising = western.rising ? westernSignLabel(western.rising.sign) : "ยังไม่ทราบเวลาเกิด";

  return (
    <section aria-label="เทียบโหราศาสตร์ไทย สากล และจีน" className="border-b border-line bg-surface">
      <div className="shell py-8 md:py-10">
        <div className="grid gap-3 md:grid-cols-3 md:gap-5">
          <div className="border border-line bg-midnight px-5 py-4 md:p-5">
            <p className="text-[0.9375rem] text-gold">โหราศาสตร์ไทย · นิรายนะ (Lahiri)</p>
            <p className="mt-2 font-serif text-2xl">{thaiLagna}</p>
            <p className="mt-1 text-mist">ราศีอาทิตย์แบบไทย ราศี{thaiSunSign(chart)}</p>
          </div>
          <div className="border border-line bg-midnight px-5 py-4 md:p-5">
            <p className="text-[0.9375rem] text-gold">โหราศาสตร์สากล · สายนะ (Tropical)</p>
            <p className="mt-2 font-serif text-2xl">Sun {westernSignLabel(western.sun.sign)}</p>
            <p className="mt-1 text-mist">
              Moon {WESTERN_SIGNS[western.moon.sign].name} · Rising {rising}
            </p>
          </div>
          <div className="border border-line bg-midnight px-5 py-4 md:p-5">
            <p className="text-[0.9375rem] text-gold">โหราศาสตร์จีน · ซื่อจู่ปาจื้อ (四柱八字)</p>
            <p className="mt-2 font-serif text-2xl">{dayMasterTitle(chart)}</p>
            <p className="mt-1 text-mist">
              ปี{BRANCHES[chart.bazi.year.branch].animal} · {pillars}
            </p>
          </div>
        </div>
        <p className="mt-5 max-w-[46rem] text-[0.9375rem] leading-relaxed text-mist">
          ทำไมได้ผลต่างกัน: ระบบไทยอิงกลุ่มดาวจริงบนท้องฟ้า จึงถอยหลังจากระบบสากลราว 24° ส่วนระบบสากลอิงฤดูกาล
          โดยเริ่มราศีเมษที่จุดวสันตวิษุวัต ราศีของคนคนเดียวจึงมักต่างกันหนึ่งราศี ส่วนระบบจีนไม่ใช้ราศี แต่อ่านธาตุจากปี เดือน วัน และยามเกิด
        </p>
        <div className="mt-7 flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:items-center">
          <span className="text-mist">อ่านคำทำนายแบบ</span>
          <div className="grid grid-cols-3 rounded border border-[#4a5468] p-1">
            {MODES.map((m) => {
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
