import {
  BHUMI,
  PLANETS,
  THAKSA_ORDER,
  type BhumiId,
  type NameLetter,
  type NatalChart,
} from "@/lib/astrology";
import type { NameReading } from "@/lib/reading";
import { Notice } from "./Blocks";

/** สระและเครื่องหมายที่ต้องเกาะพยัญชนะ แสดงคู่กับขีดแทนตัวพยัญชนะ */
const COMBINING = /^[\u0e31\u0e33-\u0e3a]$/;
const shown = (text: string) => (COMBINING.test(text) ? `–${text}` : text);

function Letters({ letters }: { letters: readonly NameLetter[] }) {
  return (
    <ul className="flex flex-wrap gap-x-1 gap-y-3">
      {letters.map((l, i) => {
        const bad = l.bhumi === "kalakini";
        return (
          <li key={i} className="grid min-w-14 justify-items-center px-1">
            <span className={`font-serif text-2xl leading-[1.7] ${bad ? "text-alert" : ""}`}>{shown(l.text)}</span>
            <span className={`text-sm ${bad ? "text-alert" : "text-mist"}`}>{BHUMI[l.bhumi].name}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** ผังทักษาแบบดั้งเดิม 3×3 ช่อง เวียนขวาจากอาทิตย์ที่มุมซ้ายบน */
const GRID_POSITION = [0, 1, 2, 5, 8, 7, 6, 3];

function ThaksaGrid({ chart }: { chart: NatalChart }) {
  const cells: ({ bhumi: BhumiId; planet: string; letters: string; count: number } | null)[] =
    Array(9).fill(null);
  for (const row of chart.thaksa) {
    cells[GRID_POSITION[THAKSA_ORDER.indexOf(row.planet)]] = {
      bhumi: row.bhumi,
      planet: PLANETS[row.planet].name,
      letters: row.letters,
      count: chart.name.counts[row.bhumi],
    };
  }
  return (
    <div className="grid max-w-[42rem] grid-cols-3 gap-px border border-line bg-line">
      {cells.map((cell, i) =>
        cell ? (
          <div key={i} className="bg-midnight p-2.5 xs:p-4">
            <p className={`font-medium leading-snug ${cell.bhumi === "kalakini" ? "text-alert" : "text-gold"}`}>
              {BHUMI[cell.bhumi].name}
            </p>
            <p className="text-sm text-mist">ดาว{cell.planet}</p>
            <p className="mt-1.5 text-sm leading-relaxed">{cell.letters}</p>
            {chart.name.total > 0 && (
              <p className="mt-1 text-sm text-mist">ในชื่อ {cell.count} ตัว</p>
            )}
          </div>
        ) : (
          <div key={i} className="grid place-content-center bg-surface p-2.5 text-center">
            <p className="text-sm text-mist">ทักษา</p>
            <p className="leading-snug">{chart.day.label}</p>
          </div>
        ),
      )}
    </div>
  );
}

export function NameAnalysis({ chart, reading }: { chart: NatalChart; reading: NameReading | null }) {
  const noName = chart.input.firstName === "" && chart.input.lastName === "";
  return (
    <div>
      <h3 className="text-xl">{noName ? "ทักษาเดิม" : "ชื่อ-นามสกุลตามหลักทักษา"}</h3>
      {noName ? (
        <div className="mt-4 max-w-[42rem]">
          <Notice>กรอกชื่อ-นามสกุลเพิ่มเติมเพื่อดูผลวิเคราะห์ทักษาชื่อ</Notice>
        </div>
      ) : reading ? (
        <>
          <div className="mt-5 grid gap-5">
            <Letters letters={chart.name.first} />
            {chart.name.last.length > 0 && <Letters letters={chart.name.last} />}
          </div>
          <div className="mt-6 grid max-w-[42rem] gap-4">
            {reading.dominant.map((d, i) => (
              <p key={d.bhumi}>
                <span className="font-medium text-gold">
                  {i === 0 ? "เด่นที่สุดคือภูมิ" : "รองลงมาคือภูมิ"}
                  {BHUMI[d.bhumi].name}
                </span>{" "}
                {d.text}
              </p>
            ))}
            {reading.initial && <p>{reading.initial}</p>}
            <p>
              <span className={`font-medium ${reading.kalakini.level === "none" ? "text-gold" : "text-alert"}`}>
                อักษรกาลกิณี
              </span>{" "}
              {reading.kalakini.text}
            </p>
            {reading.scriptNote && <p className="text-[0.9375rem] text-mist">{reading.scriptNote}</p>}
          </div>
        </>
      ) : (
        <p className="mt-3 max-w-[42rem]">
          ชื่อที่กรอกไม่มีอักษรไทยหรืออักษรโรมันให้วิเคราะห์ ลองกลับไปแก้ไขข้อมูลและกรอกชื่อเป็นภาษาไทย
        </p>
      )}
      <div className="mt-8">
        <ThaksaGrid chart={chart} />
        <p className="mt-3 max-w-[42rem] text-[0.9375rem] leading-relaxed text-mist">
          ทักษานับจากวันเกิด แต่ละช่องคือภูมิที่ดาวครองพร้อมอักษรประจำดาว วรรณยุกต์และการันต์ไม่นับ
        </p>
      </div>
    </div>
  );
}
