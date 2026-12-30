"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { HOUSES, SIGNS, computeChart, type NatalChart } from "@/lib/astrology";
import { decodeBirth, toBirthInput } from "@/lib/birth-params";
import { parseDayKey, useHash, useTodayKey } from "@/lib/hooks";
import { readingProvider, type Reading, type ThemeReading } from "@/lib/reading";
import { lagnaTitle } from "@/lib/share/summary";
import { LogoMark } from "../Logo";
import { BlockList, Notice, Section } from "./Blocks";
import { NameAnalysis } from "./NameAnalysis";
import { Overview, PlanetTable } from "./Overview";
import { SectionNav, type NavItem } from "./SectionNav";
import { ShareActions } from "./ShareActions";
import { Timeline } from "./Timeline";

const NAV: readonly NavItem[] = [
  { id: "overview", label: "พื้นดวง" },
  { id: "finance", label: "การเงิน" },
  { id: "love", label: "ความรัก" },
  { id: "health", label: "สุขภาพ" },
  { id: "family", label: "ครอบครัว" },
  { id: "timeline", label: "แผนที่ชีวิต" },
];

function Message({ title, text, action }: { title: string; text: string; action?: boolean }) {
  return (
    <main className="shell grid flex-1 place-content-center justify-items-center gap-4 py-24 text-center">
      <LogoMark className="size-16" />
      <h1 className="text-2xl">{title}</h1>
      <p className="max-w-md text-mist">{text}</p>
      {action && (
        <Link href="/" className="btn btn-gold mt-2">
          กรอกข้อมูลเกิด
        </Link>
      )}
    </main>
  );
}

const houseSubtitle = (chart: NatalChart, ...houses: number[]) =>
  houses.map((h) => `${HOUSES[h].name} ราศี${SIGNS[chart.houses[h].sign].name}`).join(" · ");

function Theme({ theme }: { theme: ThemeReading }) {
  return (
    <>
      <BlockList blocks={theme.blocks} />
      {theme.note && (
        <div className="mt-10 max-w-[42rem]">
          <Notice>{theme.note}</Notice>
        </div>
      )}
    </>
  );
}

export function ReadingView() {
  const hash = useHash();
  const todayKey = useTodayKey();
  const [result, setResult] = useState<{ chart: NatalChart; reading: Reading } | null>(null);
  const [failedChart, setFailedChart] = useState<NatalChart | null>(null);

  const chart = useMemo(() => {
    const record = hash ? decodeBirth(hash) : null;
    return record ? computeChart(toBirthInput(record)) : null;
  }, [hash]);

  useEffect(() => {
    if (!chart || !todayKey) return;
    let alive = true;
    readingProvider.generate({ chart, today: parseDayKey(todayKey) }).then(
      (reading) => alive && setResult({ chart, reading }),
      () => alive && setFailedChart(chart),
    );
    return () => {
      alive = false;
    };
  }, [chart, todayKey]);

  if (hash !== null && !chart) {
    return (
      <Message
        title="ยังไม่มีข้อมูลเกิดให้อ่าน"
        text="ลิงก์นี้ไม่มีข้อมูลเกิดหรือข้อมูลไม่ครบ กรอกใหม่ได้ในไม่ถึงหนึ่งนาที"
        action
      />
    );
  }
  if (chart && failedChart === chart) {
    return <Message title="อ่านดวงไม่สำเร็จ" text="เกิดข้อผิดพลาดระหว่างสร้างคำทำนาย ลองกรอกข้อมูลอีกครั้ง" action />;
  }
  if (!chart || result?.chart !== chart) {
    return <Message title="กำลังผูกดวง" text="คำนวณตำแหน่งดาวจากวัน เวลา และสถานที่เกิดของคุณ" />;
  }

  const { reading } = result;
  return (
    <main>
      <Overview key={hash} chart={chart} reading={reading} editHref={`/${hash}`} />
      <SectionNav items={NAV} />

      <Section id="overview" title="ภาพรวมและพื้นดวงชะตา" subtitle={lagnaTitle(chart)}>
        <BlockList blocks={reading.overview.blocks} />
        <div className="mt-14 grid gap-14">
          <NameAnalysis chart={chart} reading={reading.overview.name} />
          <PlanetTable chart={chart} />
        </div>
      </Section>
      <Section id="finance" title="การเงิน" subtitle={houseSubtitle(chart, 1, 10)}>
        <Theme theme={reading.finance} />
      </Section>
      <Section id="love" title="ความรักและคู่ครอง" subtitle={houseSubtitle(chart, 6)}>
        <Theme theme={reading.love} />
      </Section>
      <Section id="health" title="สุขภาพ" subtitle={houseSubtitle(chart, 5, 7)}>
        <Theme theme={reading.health} />
      </Section>
      <Section id="family" title="ครอบครัว" subtitle={houseSubtitle(chart, 3)}>
        <Theme theme={reading.family} />
      </Section>
      <Section id="timeline" title="แผนที่ชีวิตตามช่วงอายุ" subtitle="อ่านจากดาวเสวยอายุและดาวแทรกตามมหาทักษา">
        <Timeline key={hash} chart={chart} timeline={reading.timeline} />
      </Section>

      <div className="border-t border-line bg-surface">
        <div className="shell grid gap-6 py-14 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-2xl">เก็บคำทำนายไว้ หรือส่งให้คนที่คุณอยากให้อ่าน</h2>
            <p className="mt-1 text-mist">การ์ดภาพขนาดพอดีสำหรับ IG Story และ LINE</p>
          </div>
          <ShareActions chart={chart} reading={reading} />
        </div>
      </div>
    </main>
  );
}
