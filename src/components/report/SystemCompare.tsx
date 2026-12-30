import { SIGNS, WESTERN_SIGNS, type NatalChart } from "@/lib/astrology";
import type { SystemMode } from "@/lib/reading";
import { thaiSunSign, westernSignLabel } from "@/lib/share/summary";

const MODES: readonly { id: SystemMode; label: string }[] = [
  { id: "thai", label: "โหราศาสตร์ไทย" },
  { id: "western", label: "โหราศาสตร์สากล" },
];

/** เทียบสองระบบไว้ด้านบนสุด และเป็นตัวสลับโหมดการอ่าน */
export function SystemCompare({
  chart,
  mode,
  onModeChange,
}: {
  chart: NatalChart;
  mode: SystemMode;
  onModeChange: (mode: SystemMode) => void;
}) {
  const { western } = chart;
  const thaiLagna =
    chart.lagna.source === "ascendant"
      ? `ลัคนาราศี${SIGNS[chart.lagna.sign].name}`
      : `ราศีเกิด${SIGNS[chart.lagna.sign].name}`;
  const rising = western.rising ? westernSignLabel(western.rising.sign) : "ยังไม่ทราบเวลาเกิด";

  return (
    <section aria-label="เทียบโหราศาสตร์ไทยกับโหราศาสตร์สากล" className="border-b border-line bg-surface">
      <div className="shell py-8 md:py-10">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="border border-line bg-midnight p-5">
            <p className="text-[0.9375rem] text-gold">โหราศาสตร์ไทย · นิรายนะ (Lahiri)</p>
            <p className="mt-2 font-serif text-2xl">{thaiLagna}</p>
            <p className="mt-1 text-mist">ราศีอาทิตย์แบบไทย ราศี{thaiSunSign(chart)}</p>
          </div>
          <div className="border border-line bg-midnight p-5">
            <p className="text-[0.9375rem] text-gold">โหราศาสตร์สากล · เขตร้อน (Tropical)</p>
            <p className="mt-2 font-serif text-2xl">Sun {westernSignLabel(western.sun.sign)}</p>
            <p className="mt-1 text-mist">
              Moon {WESTERN_SIGNS[western.moon.sign].name} · Rising {rising}
            </p>
          </div>
        </div>
        <p className="mt-5 max-w-[46rem] text-[0.9375rem] leading-relaxed text-mist">
          ทำไมสองระบบได้ราศีต่างกัน: ระบบไทยอิงกลุ่มดาวจริงบนท้องฟ้า จึงถอยหลังจากระบบสากลราว 24° ส่วนระบบสากลอิงฤดูกาล
          โดยเริ่มราศีเมษที่จุดวสันตวิษุวัต ทำให้ราศีของคนคนเดียวมักต่างกันหนึ่งราศี
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="text-mist">อ่านคำทำนายแบบ</span>
          <div className="inline-grid grid-cols-2 rounded border border-[#4a5468] p-1">
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onModeChange(m.id)}
                  className={`min-h-11 rounded px-4 text-[0.9375rem] transition-colors ${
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
