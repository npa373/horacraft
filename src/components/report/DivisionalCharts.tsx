import { PLANETS, SIGNS, isVargottama, navamsa, trianga, type NatalChart, type VargaPosition } from "@/lib/astrology";
import { NatalWheel } from "../NatalWheel";
import { Chevron } from "./Blocks";

const CHARTS: readonly { name: string; note: string; of: (longitude: number) => VargaPosition }[] = [
  { name: "ดวงนวางค์", note: "แบ่งราศีเป็นเก้าส่วน ใช้ดูกำลังแท้ของดาวและเรื่องคู่ครอง", of: navamsa },
  { name: "ดวงตรียางค์", note: "แบ่งราศีเป็นสามส่วน ใช้ดูรายละเอียดของดาวเพิ่มเติม", of: trianga },
];

/** ดวงย่อยสำหรับผู้ที่ศึกษาโหราศาสตร์ พับไว้เป็นค่าเริ่มต้น */
export function DivisionalCharts({ chart }: { chart: NatalChart }) {
  const lagna = chart.lagna.source === "ascendant" ? chart.lagna.sign * 30 + chart.lagna.degree : null;
  const strong = [
    ...(lagna !== null && isVargottama(lagna) ? ["ลัคนา"] : []),
    ...chart.planets.filter((p) => isVargottama(p.longitude)).map((p) => PLANETS[p.planet].name),
  ];
  return (
    <details className="group border-y border-line">
      <summary className="flex min-h-14 cursor-pointer items-center gap-3 py-4 font-serif text-xl hover:text-gold">
        <Chevron />
        ข้อมูลเชิงลึก: ดวงนวางค์และตรียางค์
      </summary>
      <div className="grid gap-10 pt-4 pb-8 md:grid-cols-2">
        {CHARTS.map(({ name, note, of }) => {
          const planets = chart.planets.map((p) => ({ planet: p.planet, ...of(p.longitude) }));
          const position = lagna === null ? null : of(lagna);
          return (
            <figure key={name}>
              <NatalWheel
                planets={planets}
                lagna={position}
                label={`${name} ${[
                  ...(position ? [`ลัคนาราศี${SIGNS[position.sign].name}`] : []),
                  ...planets.map((p) => `${PLANETS[p.planet].name}ราศี${SIGNS[p.sign].name}`),
                ].join(" ")}`}
              />
              <figcaption className="mt-3 text-center">
                <span className="font-medium">{name}</span>
                <span className="block text-[0.9375rem] text-mist">{note}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="max-w-[42rem] pb-6 text-[0.9375rem] leading-relaxed text-mist">
        {strong.length
          ? `${strong.join(" ")} เป็นวรโคตมนวางค์ คืออยู่ราศีเดียวกันทั้งดวงหลักและนวางค์ ตำราถือว่ามีกำลังเพิ่มขึ้น `
          : ""}
        {lagna === null
          ? "ไม่ทราบเวลาเกิด จึงไม่มีลัคนาในดวงย่อย และตำแหน่งจันทร์อาจคลาดได้"
          : "ลัคนาในนวางค์เปลี่ยนราวทุก 13 นาที เวลาเกิดที่คลาดเล็กน้อยจึงทำให้ผลต่างได้"}
      </p>
    </details>
  );
}
