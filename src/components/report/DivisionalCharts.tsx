import {
  isVargottama,
  navamsa,
  trianga,
  type NatalChart,
  type VargaPosition,
} from "@/lib/astrology";
import { NatalWheel } from "../NatalWheel";
import { Chevron } from "./Blocks";
import { useLang } from "../Lang";
import { type Translate } from "@/lib/i18n";

const chartsOf = (t: Translate): { name: string; note: string; of: (longitude: number) => VargaPosition }[] => [
  { name: t("ดวงนวางค์", "Navamsa chart"), note: t("แบ่งราศีเป็นเก้าส่วน ใช้ดูกำลังแท้ของดาวและเรื่องคู่ครอง", "Divides each sign into nine parts. Used to see a planet's true strength and matters of partnership."), of: navamsa },
  { name: t("ดวงตรียางค์", "Trianga (Drekkana) chart"), note: t("แบ่งราศีเป็นสามส่วน ใช้ดูรายละเอียดของดาวเพิ่มเติม", "Divides each sign into three parts. Used for extra detail about the planets."), of: trianga },
];

/** ดวงย่อยสำหรับผู้ที่ศึกษาโหราศาสตร์ พับไว้เป็นค่าเริ่มต้น */
export function DivisionalCharts({ chart }: { chart: NatalChart }) {
  const { t, n } = useLang();
  const lagna = chart.lagna.source === "ascendant" ? chart.lagna.sign * 30 + chart.lagna.degree : null;
  const strong = [
    ...(lagna !== null && isVargottama(lagna) ? [t("ลัคนา", "Ascendant")] : []),
    ...chart.planets.filter((p) => isVargottama(p.longitude)).map((p) => n.planet(p.planet)),
  ];
  return (
    <details className="group border-y border-line">
      <summary className="flex min-h-14 cursor-pointer items-center gap-3 py-4 font-serif text-xl hover:text-gold">
        <Chevron />{t("ข้อมูลเชิงลึก: ดวงนวางค์และตรียางค์", "In depth: Navamsa and Trianga charts")}</summary>
      <div className="grid gap-10 pt-4 pb-8 md:grid-cols-2">
        {chartsOf(t).map(({ name, note, of }) => {
          const planets = chart.planets.map((p) => ({ planet: p.planet, ...of(p.longitude) }));
          const position = lagna === null ? null : of(lagna);
          return (
            <figure key={name}>
              <NatalWheel
                planets={planets}
                lagna={position}
                label={`${name} ${[
                  ...(position ? [t(`ลัคนาราศี${n.sign(position.sign)}`, `Ascendant in ${n.sign(position.sign)}`)] : []),
                  ...planets.map((p) => t(`${n.planet(p.planet)}ราศี${n.sign(p.sign)}`, `${n.planet(p.planet)} in ${n.sign(p.sign)}`)),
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
          ? t(`${strong.join(" ")} เป็นวรโคตมนวางค์ คืออยู่ราศีเดียวกันทั้งดวงหลักและนวางค์ ตำราถือว่ามีกำลังเพิ่มขึ้น `, `Vargottama (in the same sign in both the main and Navamsa charts, which tradition counts as added strength): ${strong.join(", ")}. `)
          : ""}
        {lagna === null
          ? t("ไม่ทราบเวลาเกิด จึงไม่มีลัคนาในดวงย่อย และตำแหน่งจันทร์อาจคลาดได้", "Birth time is unknown, so these charts leave out the point that depends on it, and the Moon may be off.")
          : t("ลัคนาในนวางค์เปลี่ยนราวทุก 13 นาที เวลาเกิดที่คลาดเล็กน้อยจึงทำให้ผลต่างได้", "The Navamsa Ascendant changes about every 13 minutes, so a small error in the birth time can change the result.")}
      </p>
    </details>
  );
}
