"use client";

import { useEffect, useState } from "react";
import type { WheelPlanet } from "@/lib/wheel";
import { NatalWheel } from "./NatalWheel";
import { LogoMark } from "./Logo";
import { useLang } from "./Lang";

/** ผังราศีจักรของท้องฟ้าจริงในขณะที่เปิดหน้า คำนวณด้วยเอนจินเดียวกับการผูกดวง */
export function SkyNow() {
  const { t } = useLang();
  const [planets, setPlanets] = useState<WheelPlanet[]>([]);

  useEffect(() => {
    let alive = true;
    import("@/lib/astrology").then(({ PLANET_IDS, siderealLongitude }) => {
      if (!alive) return;
      const now = Date.now();
      setPlanets(
        PLANET_IDS.map((planet) => {
          const longitude = siderealLongitude(planet, now);
          return { planet, sign: Math.floor(longitude / 30), degree: longitude % 30 };
        }),
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <figure>
      <NatalWheel planets={planets} label={t("ผังราศีจักรแสดงตำแหน่งดาวบนท้องฟ้าในขณะนี้", "Zodiac wheel showing where the planets are in the sky right now")}>
        <foreignObject x={164} y={164} width={72} height={72}>
          <LogoMark className="size-full" />
        </foreignObject>
      </NatalWheel>
      <figcaption className="mt-4 text-center text-[0.9375rem] text-mist">{t("ตำแหน่งดาวบนท้องฟ้าขณะนี้ ตามระบบนิรายนะ", "The planets in the sky right now, in the sidereal zodiac")}</figcaption>
    </figure>
  );
}
