import { BRANCHES, STEMS, type FourPillars as Pillars, type NatalChart } from "@/lib/astrology";
import { Notice } from "./Blocks";

const ELEMENT_NAMES = { wood: "ไม้", fire: "ไฟ", earth: "ดิน", metal: "ทอง", water: "น้ำ" } as const;

/** ซื่อจู่ปาจื้อ: เสาทั้งสี่ของดวงแบบจีน แสดงเป็นตาราง */
export function FourPillarsTable({ chart }: { chart: NatalChart }) {
  const b: Pillars = chart.bazi;
  const columns: { label: string; pillar: Pillars["year"] | null; note: string }[] = [
    { label: "ปี", pillar: b.year, note: "เสาบรรพบุรุษ" },
    { label: "เดือน", pillar: b.month, note: "เสาพ่อแม่และการงาน" },
    { label: "วัน", pillar: b.day, note: "เสาตัวเจ้าชะตา" },
    { label: "ชั่วโมง", pillar: b.hour, note: "เสาลูกหลานและปลายชีวิต" },
  ];
  const day = STEMS[b.dayMaster];
  const counts = Object.entries(b.elementCount) as [keyof typeof ELEMENT_NAMES, number][];

  return (
    <div>
      <h3 className="text-xl">ซื่อจู่ปาจื้อ (สี่เสาแปดอักษร)</h3>
      <p className="mt-2 max-w-[42rem] text-mist">
        ดวงแบบจีนที่แบ่งเป็นเสาปี เดือน วัน และชั่วโมง เดือนและปีเปลี่ยนตามเทอมสุริยคติ จึงไม่ตรงกับปฏิทินจันทรคติโดยตรง
      </p>
      <div className="mt-5 max-w-[42rem]">
        <table className="w-full text-center tabular-nums">
          <thead className="text-mist">
            <tr>
              {columns.map((c) => (
                <th key={c.label} className="border-b border-line py-2 font-normal">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {columns.map((c) => (
                <td key={c.label} className="py-4">
                  {c.pillar ? (
                    <>
                      <p className="font-serif text-3xl text-gold">{STEMS[c.pillar.stem].han}</p>
                      <p className="mt-1 text-[0.9375rem]">
                        {STEMS[c.pillar.stem].thai} · ธาตุ{STEMS[c.pillar.stem].elementThai}
                      </p>
                    </>
                  ) : (
                    <p className="text-mist">ไม่ทราบ</p>
                  )}
                </td>
              ))}
            </tr>
            <tr className="border-b border-line">
              {columns.map((c) => (
                <td key={c.label} className="py-4">
                  {c.pillar ? (
                    <>
                      <p className="font-serif text-3xl">{BRANCHES[c.pillar.branch].han}</p>
                      <p className="mt-1 text-[0.9375rem]">
                        {BRANCHES[c.pillar.branch].thai} · {BRANCHES[c.pillar.branch].animal}
                      </p>
                    </>
                  ) : (
                    <p className="text-mist">–</p>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-5 max-w-[42rem]">
        <span className="font-medium text-gold">ธาตุประจำตัว (日主):</span> {day.han} {day.thai} ธาตุ{day.elementThai}
        {" "}เป็นตัวแทนของคุณในดวงแบบจีน
      </p>
      <p className="mt-2 max-w-[42rem] text-[0.9375rem] text-mist">
        สัดส่วนธาตุในแปดอักษร:{" "}
        {counts.map(([e, n]) => `${ELEMENT_NAMES[e]} ${n}`).join(" · ")}
      </p>
      {!chart.input.time && (
        <div className="mt-4 max-w-[42rem]">
          <Notice>ยังไม่ทราบเวลาเกิด เสาชั่วโมงจึงยังไม่แสดง เสาปี เดือน และวันยังคำนวณได้ตามปกติ</Notice>
        </div>
      )}
    </div>
  );
}
