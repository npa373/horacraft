import {
  AstroTime,
  Body,
  Ecliptic,
  EclipticGeoMoon,
  GeoVector,
  SiderealTime,
  SunPosition,
  e_tilt,
} from "astronomy-engine";
import { mod, type PlanetId } from "./constants";

const DEG = Math.PI / 180;
const J2000 = 2451545.0;
const UNIX_EPOCH_JD = 2440587.5;

export const julianDayUt = (utcMs: number): number => utcMs / 86_400_000 + UNIX_EPOCH_JD;

/**
 * อายนางศะลาหิรี (Lahiri / Chitrapaksha) แบบค่าเฉลี่ย หน่วยองศา
 * ยึดค่า ณ J2000 = 23.857092° แล้วเลื่อนตามอัตรา precession ของ IAU 2006
 */
export function lahiriAyanamsa(utcMs: number): number {
  const t = (julianDayUt(utcMs) - J2000) / 36525;
  return 23.857092 + (5028.796195 * t + 1.1054348 * t * t) / 3600;
}

/** ลองจิจูดเฉลี่ยของราหู (จุดตัดขึ้นของวงโคจรจันทร์) แบบสายนะ */
function meanNodeTropical(utcMs: number): number {
  const t = (julianDayUt(utcMs) - J2000) / 36525;
  return mod(125.0445479 - 1934.1362891 * t + 0.0020754 * t * t + (t * t * t) / 467441, 360);
}

/**
 * เกตุไทย (๙) ตามคัมภีร์สุริยยาตร์ เดินถอยหลังรอบละ 679 วัน เป็นจุดคนละชนิดกับ
 * Ketu แบบภารตะที่อยู่ตรงข้ามราหูเสมอ
 */
export function thaiKetu(utcMs: number): number {
  const bangkokDays = julianDayUt(utcMs) + 0.5 + 7 / 24;
  const elapsed = mod(bangkokDays - 1954167 - 1 - 344, 679);
  return mod(360 - (elapsed * 360) / 679, 360);
}

const BODY_OF: Partial<Record<PlanetId, Body>> = {
  3: Body.Mars,
  4: Body.Mercury,
  5: Body.Jupiter,
  6: Body.Venus,
  7: Body.Saturn,
  0: Body.Uranus,
};

/** ลองจิจูดแบบเขตร้อน (tropical, ฤดูกาล) ของดาวดวงที่ 0–7 และจันทร์ ณ เวลา UTC หน่วยองศา 0–360 */
export function tropicalLongitude(planet: PlanetId, utcMs: number): number {
  const time = new AstroTime(new Date(utcMs));
  const nutation = e_tilt(time).dpsi / 3600;
  let raw: number;
  if (planet === 1) raw = SunPosition(time).elon;
  else if (planet === 2) raw = EclipticGeoMoon(time).lon;
  else raw = Ecliptic(GeoVector(BODY_OF[planet]!, time, true)).elon;
  return mod(raw - nutation, 360);
}

/** ลองจิจูดแบบนิรายนะ (sidereal, Lahiri) ของดาว ณ เวลา UTC หน่วยองศา 0–360 */
export function siderealLongitude(planet: PlanetId, utcMs: number): number {
  if (planet === 9) return thaiKetu(utcMs);
  const ayanamsa = lahiriAyanamsa(utcMs);
  if (planet === 8) return mod(meanNodeTropical(utcMs) - ayanamsa, 360);
  return mod(tropicalLongitude(planet, utcMs) - ayanamsa, 360);
}

/** ลองจิจูดลัคนาแบบเขตร้อน (จุดที่ขอบฟ้าตะวันออกตัดสุริยวิถี) */
export function tropicalAscendant(utcMs: number, lat: number, lng: number): number {
  const time = new AstroTime(new Date(utcMs));
  const tilt = e_tilt(time);
  const eps = tilt.tobl * DEG;
  const ramc = mod(SiderealTime(time) * 15 + lng, 360) * DEG;
  // ที่ขั้วโลกพอดีค่า tan ไม่นิยาม จึงจำกัดไว้เล็กน้อย
  const phi = Math.max(-89.9, Math.min(89.9, lat)) * DEG;

  let asc = Math.atan2(
    Math.cos(ramc),
    -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)),
  );
  const mc = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps));
  // เหนือเส้นอาร์กติกจุดตัดอาจสลับข้าง ลัคนาต้องอยู่ทางตะวันออกของเมอริเดียนเสมอ
  if (mod((asc - mc) / DEG, 360) > 180) asc += Math.PI;

  return mod(asc / DEG - tilt.dpsi / 3600, 360);
}

/** ลองจิจูดลัคนาแบบนิรายนะ */
export function siderealAscendant(utcMs: number, lat: number, lng: number): number {
  return mod(tropicalAscendant(utcMs, lat, lng) - lahiriAyanamsa(utcMs), 360);
}
