"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { STEMS, computeChart, type NatalChart } from "@/lib/astrology";
import { decodeBirth, toBirthInput } from "@/lib/birth-params";
import { parseDayKey, saveMode, savedMode, useHash, useTodayKey } from "@/lib/hooks";
import { readingProvider, type Reading, type SystemMode, type ThemeReading } from "@/lib/reading";
import { modeTitle, pillarsLine, westernSunTitle } from "@/lib/share/summary";
import { LogoMark } from "../Logo";
import { BlockList, Notice, Section } from "./Blocks";
import { ChineseTimeline } from "./ChineseTimeline";
import { DivisionalCharts } from "./DivisionalCharts";
import { NameAnalysis } from "./NameAnalysis";
import { Overview, PlanetTable } from "./Overview";
import { SystemCompare } from "./SystemCompare";
import { SectionNav, type NavItem } from "./SectionNav";
import { ShareActions } from "./ShareActions";
import { Timeline } from "./Timeline";
import { Transits } from "./Transits";
import { WesternTimeline } from "./WesternTimeline";
import { useLang } from "../Lang";
import { homePath, type Translate } from "@/lib/i18n";
import type { Names } from "@/lib/i18n/names";

const navItems = (t: Translate, mode: SystemMode): NavItem[] => [
  { id: "overview", label: t("พื้นดวง", "Overview") },
  // ดาวจรมีเฉพาะโหมดไทย
  ...(mode === "thai" ? [{ id: "transits", label: t("ดาวจรตอนนี้", "Planets now") }] : []),
  { id: "finance", label: t("การเงิน", "Money") },
  { id: "love", label: t("ความรัก", "Love") },
  { id: "health", label: t("สุขภาพ", "Health") },
  { id: "family", label: t("ครอบครัว", "Family") },
  { id: "timeline", label: t("แผนที่ชีวิต", "Life map") },
];

function Message({ title, text, action }: { title: string; text: string; action?: boolean }) {
  const { lang, t } = useLang();
  return (
    <main className="shell grid flex-1 place-content-center justify-items-center gap-4 py-24 text-center">
      <LogoMark className="size-16" />
      <h1 className="text-2xl">{title}</h1>
      <p className="max-w-md text-mist">{text}</p>
      {action && (
        <Link href={homePath(lang)} className="btn btn-gold mt-2">{t("กรอกข้อมูลเกิด", "Enter birth details")}</Link>
      )}
    </main>
  );
}

const houseSubtitle = (t: Translate, n: Names, chart: NatalChart, ...houses: number[]) =>
  houses.map((h) => t(`${n.house(h)} ราศี${n.sign(chart.houses[h].sign)}`, `${n.house(h)} in ${n.sign(chart.houses[h].sign)}`)).join(" · ");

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
  const { lang, t, n } = useLang();
  const [mode, setMode] = useState<SystemMode>(savedMode);
  const nav = useMemo(() => navItems(t, mode), [t, mode]);

  const changeMode = (next: SystemMode) => {
    setMode(next);
    saveMode(next);
  };

  const chart = useMemo(() => {
    const record = hash ? decodeBirth(hash) : null;
    return record ? computeChart(toBirthInput(record, lang)) : null;
  }, [hash, lang]);

  useEffect(() => {
    if (!chart || !todayKey) return;
    let alive = true;
    readingProvider.generate({ chart, today: parseDayKey(todayKey), lang }).then(
      (reading) => alive && setResult({ chart, reading }),
      () => alive && setFailedChart(chart),
    );
    return () => {
      alive = false;
    };
  }, [chart, todayKey, lang]);

  if (hash !== null && !chart) {
    return (
      <Message
        title={t("ยังไม่มีข้อมูลเกิดให้อ่าน", "No birth details to read yet")}
        text={t("ลิงก์นี้ไม่มีข้อมูลเกิดหรือข้อมูลไม่ครบ กรอกใหม่ได้ในไม่ถึงหนึ่งนาที", "This link has no birth details, or they are incomplete. You can enter them again in under a minute.")}
        action
      />
    );
  }
  if (chart && failedChart === chart) {
    return <Message title={t("อ่านดวงไม่สำเร็จ", "The reading could not be made")} text={t("เกิดข้อผิดพลาดระหว่างสร้างคำทำนาย ลองกรอกข้อมูลอีกครั้ง", "Something went wrong while creating the reading. Please enter the details again.")} action />;
  }
  if (!chart || result?.chart !== chart) {
    return <Message title={t("กำลังผูกดวง", "Casting your chart")} text={t("คำนวณตำแหน่งดาวจากวัน เวลา และสถานที่เกิดของคุณ", "Working out planet positions from your date, time and place of birth.")} />;
  }

  const { reading } = result;
  const themes = mode === "thai" ? reading : reading[mode];
  // โหมดไทยอ่านจากภพของแต่ละเรื่อง อีกสองระบบอ่านจากตำแหน่งหลักเดียวกันทุกเรื่อง
  const subtitle = (...houses: number[]) => {
    if (mode === "western") {
      return t(`ดวงอาทิตย์${westernSunTitle(chart.western.sun.sign, lang)} · ธาตุ${n.element(chart.western.element)}`, `${westernSunTitle(chart.western.sun.sign, lang)} · ${n.element(chart.western.element)}`);
    }
    if (mode === "chinese") {
      return t(`ดิถี${n.stemNature(chart.bazi.dayMaster)} (${STEMS[chart.bazi.dayMaster].han})`, `${n.stemNature(chart.bazi.dayMaster)} Day Master (${STEMS[chart.bazi.dayMaster].han})`);
    }
    return houseSubtitle(t, n, chart, ...houses);
  };
  const timelineSubtitle = {
    thai: t("อ่านจากดาวเสวยอายุและดาวแทรกตามมหาทักษา", "Read from the ruling and sub-period planets of the Maha Thaksa system"),
    western: t("อ่านจากช่วงวัยและวัฏจักรดาวสำคัญ", "Read from life stages and major planetary cycles"),
    chinese: t("อ่านจากวัยจร ปีจร และเสาทั้งสี่", "Read from luck pillars, annual pillars and the four pillars"),
  }[mode];

  return (
    <main>
      <SystemCompare chart={chart} mode={mode} onModeChange={changeMode} />
      <Overview key={hash} chart={chart} reading={reading} editHref={`${homePath(lang)}${hash}`} mode={mode} />
      <SectionNav items={nav} />

      <Section
        id="overview"
        title={t("ภาพรวมและพื้นดวงชะตา", "Overview and birth chart")}
        subtitle={mode === "chinese" ? pillarsLine(chart, lang) : modeTitle(chart, mode, lang)}
      >
        <BlockList blocks={themes.overview.blocks} />
        {mode === "thai" && (
          <div className="mt-14 grid gap-14">
            <NameAnalysis chart={chart} reading={reading.overview.name} />
            <PlanetTable chart={chart} />
            <DivisionalCharts chart={chart} />
          </div>
        )}
      </Section>
      {mode === "thai" && (
        <Section id="transits" title={t("ดาวจรตอนนี้", "Planets right now")} subtitle={t("ดาวบนฟ้าวันนี้กำลังเดินผ่านภพไหนของคุณ", "Which of your houses today's planets are passing through")}>
          <Transits transits={reading.transits} />
        </Section>
      )}
      <Section id="finance" title={t("การเงิน", "Money")} subtitle={subtitle(1, 10)}>
        <Theme theme={themes.finance} />
      </Section>
      <Section id="love" title={t("ความรักและคู่ครอง", "Love and partnership")} subtitle={subtitle(6)}>
        <Theme theme={themes.love} />
      </Section>
      <Section id="health" title={t("สุขภาพ", "Health")} subtitle={subtitle(5, 7)}>
        <Theme theme={themes.health} />
      </Section>
      <Section id="family" title={t("ครอบครัว", "Family")} subtitle={subtitle(3)}>
        <Theme theme={themes.family} />
      </Section>
      <Section id="timeline" title={t("แผนที่ชีวิตตามช่วงอายุ", "Life map by age")} subtitle={timelineSubtitle}>
        {mode === "thai" && <Timeline key={hash} chart={chart} timeline={reading.timeline} />}
        {mode === "western" && <WesternTimeline timeline={reading.western.timeline} />}
        {mode === "chinese" && (
          <ChineseTimeline timeline={reading.chinese.timeline} editHref={`${homePath(lang)}${hash}`} />
        )}
      </Section>

      <div className="border-t border-line bg-surface">
        <div className="shell grid gap-6 py-14 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-2xl">{t("เก็บคำทำนายไว้ หรือส่งให้คนที่คุณอยากให้อ่าน", "Keep your reading, or send it to someone you would like to read it")}</h2>
            <p className="mt-1 text-mist">{t("การ์ดภาพขนาดพอดีสำหรับ IG Story และ LINE", "An image card sized for IG Stories and LINE")}</p>
          </div>
          <ShareActions chart={chart} reading={reading} mode={mode} />
        </div>
      </div>
    </main>
  );
}
