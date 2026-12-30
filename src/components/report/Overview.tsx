"use client";

import Link from "next/link";
import { useState } from "react";
import {
  DIGNITY_NAMES,
  ELEMENTS,
  HOUSES,
  PLANETS,
  SIGNS,
  type NatalChart,
} from "@/lib/astrology";
import { formatDegree, formatOffset } from "@/lib/format";
import type { Reading } from "@/lib/reading";
import { birthLine, fullName, lagnaTitle } from "@/lib/share/summary";
import { houseOf } from "@/lib/wheel";
import { NatalWheel } from "../NatalWheel";
import { Notice } from "./Blocks";
import { ShareActions } from "./ShareActions";

function notices(chart: NatalChart): string[] {
  const out: string[] = [];
  const { time } = chart.input;
  if (!time) {
    out.push(
      "คำทำนายนี้อ่านจากราศีเกิด (ราศีที่อาทิตย์สถิต) เพราะยังไม่ทราบเวลาเกิด ภาพรวมยังใช้ได้ดี หากพบเวลาเกิดในสูติบัตรภายหลัง กลับมาอ่านใหม่จะได้รายละเอียดที่ตรงขึ้น",
    );
    if (chart.sunSignUncertain) {
      out.push("อาทิตย์ย้ายราศีในวันเกิดของคุณพอดี ราศีเกิดจึงอาจเป็นราศีที่ติดกันได้ เวลาเกิดจะช่วยยืนยันเรื่องนี้");
    }
    if (chart.day.weekday === 3) {
      out.push("ทักษาและดาวเสวยอายุนี้อ่านแบบพุธกลางวัน หากเกิดหลัง 18:00 น. จะเป็นพุธกลางคืน ซึ่งให้ผลต่างออกไป");
    }
  }
  if (chart.lagna.nearBoundary) {
    out.push(
      `ลัคนาอยู่ใกล้รอยต่อราศี (${formatDegree(chart.lagna.degree)}) หากเวลาเกิดคลาดเคลื่อนเพียงไม่กี่นาที ลัคนาอาจเปลี่ยนเป็นราศีข้างเคียง`,
    );
  }
  if (chart.day.rolledBack) {
    out.push(`คุณเกิดก่อน 06:00 น. ตามการนับวันแบบไทยจึงถือเป็น${chart.day.label}`);
  }
  if (chart.instant.resolution === "ambiguous") {
    out.push("เวลาเกิดตรงกับชั่วโมงที่เกิดซ้ำสองครั้งตอนสิ้นสุดเวลาออมแสง ระบบใช้ครั้งแรกในการคำนวณ");
  }
  if (chart.instant.resolution === "skipped") {
    out.push("เวลาเกิดตรงกับชั่วโมงที่ถูกข้ามไปตอนเริ่มเวลาออมแสงของเมืองนั้น ลองตรวจเวลาในสูติบัตรอีกครั้ง");
  }
  return out;
}

export function Overview({ chart, reading, editHref }: { chart: NatalChart; reading: Reading; editHref: string }) {
  const { overview } = reading;
  const [selected, setSelected] = useState<number | null>(null);
  const sign = selected ?? chart.lagna.sign;
  const house = HOUSES[houseOf(sign, chart.lagna.sign)];
  const inside = chart.planets.filter((p) => p.sign === sign);

  return (
    <div className="shell grid gap-x-16 gap-y-10 pt-10 pb-14 md:pt-14 md:pb-20 lg:grid-cols-[minmax(0,1fr)_29rem]">
      <div className="min-w-0">
        <p className="text-lg">{fullName(chart)}</p>
        <p className="text-mist">
          {birthLine(chart)}{" "}
          <Link href={editHref} className="whitespace-nowrap text-gold underline underline-offset-4 hover:text-ivory">
            แก้ไขข้อมูล
          </Link>
        </p>

        <h1 className="mt-7 text-4xl leading-[1.4] md:text-5xl md:leading-[1.4]">{lagnaTitle(chart)}</h1>
        <p className="mt-1 font-serif text-2xl text-gold">{overview.epithet}</p>
        <p className="mt-4 max-w-xl text-lg leading-[1.8]">{overview.definition}</p>

        <dl className="mt-7 grid max-w-xl gap-x-10 gap-y-6 sm:grid-cols-2">
          <div>
            <dt className="text-mist">จุดแข็ง</dt>
            <dd>
              <ul>
                {overview.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="text-mist">สิ่งที่ควรระวัง</dt>
            <dd>
              <ul>
                {overview.cautions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <div className="mt-9">
          <ShareActions chart={chart} reading={reading} />
        </div>
      </div>

      <div className="mx-auto w-full max-w-md lg:max-w-none">
        <NatalWheel
          planets={chart.planets}
          lagna={chart.lagna.source === "ascendant" ? chart.lagna : null}
          selected={selected}
          onSelect={(s) => setSelected((prev) => (prev === s ? null : s))}
          label={`ผังดวงราศีจักร ${lagnaTitle(chart)} รายละเอียดตำแหน่งดาวอยู่ในตารางด้านล่าง`}
        >
          <g textAnchor="middle">
            <text x={200} y={202} fontSize={24} fontWeight={500} className="font-serif" fill="var(--color-gold)">
              {SIGNS[chart.lagna.sign].name}
            </text>
            <text x={200} y={225} fontSize={14} className="font-sans" fill="var(--color-mist)">
              ธาตุ{ELEMENTS[chart.element].name}
            </text>
          </g>
        </NatalWheel>
        <div aria-live="polite" className="mt-4 min-h-20 text-center">
          <p>
            <span className="font-medium">
              ราศี{SIGNS[sign].name} ภพ{house.name}
            </span>{" "}
            <span className="text-mist">{house.meaning}</span>
          </p>
          <p className="text-[0.9375rem] text-mist">
            {inside.length ? `มี${inside.map((p) => PLANETS[p.planet].name).join(" ")}สถิต` : "ไม่มีดาวสถิต"}
            {selected === null && " · แตะช่องราศีเพื่อดูภพอื่น"}
          </p>
        </div>
      </div>

      {notices(chart).length > 0 && (
        <div className="grid gap-3 lg:col-span-2">
          {notices(chart).map((n) => (
            <Notice key={n}>{n}</Notice>
          ))}
        </div>
      )}
    </div>
  );
}

export function PlanetTable({ chart }: { chart: NatalChart }) {
  const { place } = chart.input;
  const utc = new Date(chart.instant.utcMs).toISOString().slice(0, 16).replace("T", " ");
  return (
    <div>
      <h3 className="text-xl">ตำแหน่งดาวในดวง</h3>
      <div className="mt-4 max-w-[42rem]">
        <table className="w-full text-left text-[0.9375rem] tabular-nums">
          <thead className="text-mist">
            <tr className="border-b border-line">
              <th className="py-2 pr-2 font-normal">ดาว</th>
              <th className="py-2 pr-2 font-normal">ราศี</th>
              <th className="py-2 pr-2 font-normal">องศา</th>
              <th className="py-2 pr-2 font-normal">ภพ</th>
              <th className="py-2 font-normal">มาตรฐาน</th>
            </tr>
          </thead>
          <tbody>
            {chart.lagna.source === "ascendant" && (
              <tr className="border-b border-line text-gold">
                <th scope="row" className="py-2 pr-2 font-medium">
                  <span className="mr-2 inline-block w-3 font-serif">ล</span>ลัคนา
                </th>
                <td className="py-2 pr-2">{SIGNS[chart.lagna.sign].name}</td>
                <td className="py-2 pr-2">{formatDegree(chart.lagna.degree)}</td>
                <td className="py-2 pr-2">ตนุ</td>
                <td className="py-2">–</td>
              </tr>
            )}
            {chart.planets.map((p) => (
              <tr key={p.planet} className="border-b border-line">
                <th scope="row" className="py-2 pr-2 font-normal">
                  <span className="mr-2 inline-block w-3 font-serif text-gold">{PLANETS[p.planet].numeral}</span>
                  {PLANETS[p.planet].name}
                </th>
                <td className="py-2 pr-2">{SIGNS[p.sign].name}</td>
                <td className="py-2 pr-2">{formatDegree(p.degree)}</td>
                <td className="py-2 pr-2">{HOUSES[p.house].name}</td>
                <td className="py-2">{p.dignity === "none" ? "–" : DIGNITY_NAMES[p.dignity]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">
          คำนวณแบบนิรายนะ อายนางศะลาหิรี {formatDegree(chart.ayanamsa)} · เวลาสากล {utc} (
          {formatOffset(chart.instant.offsetMinutes)}) · พิกัด {place.lat}, {place.lng}
          {!chart.input.time && " · ใช้เวลาเที่ยงวันในการวางดาว จันทร์จึงอาจคลาดได้ราว 7°"}
        </p>
      </div>
    </div>
  );
}
