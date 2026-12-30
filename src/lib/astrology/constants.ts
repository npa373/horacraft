/**
 * ค่าคงที่พื้นฐานของโหราศาสตร์ไทย
 *
 * ดาวใช้เลขไทยดั้งเดิมเป็นรหัส: ๑ อาทิตย์ ๒ จันทร์ ๓ อังคาร ๔ พุธ ๕ พฤหัสบดี
 * ๖ ศุกร์ ๗ เสาร์ ๘ ราหู ๙ เกตุ ๐ มฤตยู
 */

export type PlanetId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
/** ดาวแปดดวงที่ใช้ในทักษา (ไม่รวมเกตุและมฤตยู) */
export type ThaksaPlanet = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type ElementId = "fire" | "earth" | "air" | "water";

export const PLANET_IDS: readonly PlanetId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

export const PLANETS: Record<PlanetId, { name: string; numeral: string }> = {
  1: { name: "อาทิตย์", numeral: "๑" },
  2: { name: "จันทร์", numeral: "๒" },
  3: { name: "อังคาร", numeral: "๓" },
  4: { name: "พุธ", numeral: "๔" },
  5: { name: "พฤหัสบดี", numeral: "๕" },
  6: { name: "ศุกร์", numeral: "๖" },
  7: { name: "เสาร์", numeral: "๗" },
  8: { name: "ราหู", numeral: "๘" },
  9: { name: "เกตุ", numeral: "๙" },
  0: { name: "มฤตยู", numeral: "๐" },
};

export const ELEMENTS: Record<ElementId, { name: string }> = {
  fire: { name: "ไฟ" },
  earth: { name: "ดิน" },
  air: { name: "ลม" },
  water: { name: "น้ำ" },
};

export interface SignInfo {
  name: string;
  short: string;
  element: ElementId;
  /** ดาวเจ้าเรือนเกษตร (กุมภ์ใช้ราหูตามคติไทย) */
  lord: ThaksaPlanet;
}

/** 12 ราศี เริ่มที่เมษ = 0 */
export const SIGNS: readonly SignInfo[] = [
  { name: "เมษ", short: "เมษ", element: "fire", lord: 3 },
  { name: "พฤษภ", short: "พฤษภ", element: "earth", lord: 6 },
  { name: "เมถุน", short: "เมถุน", element: "air", lord: 4 },
  { name: "กรกฎ", short: "กรกฎ", element: "water", lord: 2 },
  { name: "สิงห์", short: "สิงห์", element: "fire", lord: 1 },
  { name: "กันย์", short: "กันย์", element: "earth", lord: 4 },
  { name: "ตุล", short: "ตุล", element: "air", lord: 6 },
  { name: "พิจิก", short: "พิจิก", element: "water", lord: 3 },
  { name: "ธนู", short: "ธนู", element: "fire", lord: 5 },
  { name: "มังกร", short: "มังกร", element: "earth", lord: 7 },
  { name: "กุมภ์", short: "กุมภ์", element: "air", lord: 8 },
  { name: "มีน", short: "มีน", element: "water", lord: 5 },
];

/** 12 ภพ นับจากลัคนา (ตนุ = 0) */
export const HOUSES: readonly { name: string; meaning: string }[] = [
  { name: "ตนุ", meaning: "ตัวตนและบุคลิก" },
  { name: "กดุมภะ", meaning: "การเงินและทรัพย์สิน" },
  { name: "สหัชชะ", meaning: "เพื่อน การสื่อสาร การเดินทางใกล้" },
  { name: "พันธุ", meaning: "ครอบครัวและที่อยู่อาศัย" },
  { name: "ปุตตะ", meaning: "บุตร ความคิดสร้างสรรค์ ความสุข" },
  { name: "อริ", meaning: "อุปสรรค ภาระ และสุขภาพ" },
  { name: "ปัตนิ", meaning: "คู่ครองและหุ้นส่วน" },
  { name: "มรณะ", meaning: "การเปลี่ยนผ่านและแดนไกล" },
  { name: "ศุภะ", meaning: "ผู้ใหญ่ การศึกษา และศรัทธา" },
  { name: "กัมมะ", meaning: "การงานและเกียรติ" },
  { name: "ลาภะ", meaning: "รายรับ โชคลาภ และเครือข่าย" },
  { name: "วินาศ", meaning: "การปล่อยวางและสิ่งที่ซ่อนอยู่" },
];

export const THAI_NUMERALS = "๐๑๒๓๔๕๖๗๘๙";

export const mod = (n: number, m: number): number => ((n % m) + m) % m;

/** 12 ราศีแบบสากล (เขตร้อน) เริ่มที่ Aries = 0 ธาตุตรงกับลำดับเดียวกับราศีไทย */
export const WESTERN_SIGNS: readonly { name: string; gloss: string; element: ElementId }[] = [
  { name: "Aries", gloss: "แกะ", element: "fire" },
  { name: "Taurus", gloss: "วัว", element: "earth" },
  { name: "Gemini", gloss: "คนคู่", element: "air" },
  { name: "Cancer", gloss: "ปู", element: "water" },
  { name: "Leo", gloss: "สิงห์", element: "fire" },
  { name: "Virgo", gloss: "หญิงสาว", element: "earth" },
  { name: "Libra", gloss: "คันชั่ง", element: "air" },
  { name: "Scorpio", gloss: "แมงป่อง", element: "water" },
  { name: "Sagittarius", gloss: "คนยิงธนู", element: "fire" },
  { name: "Capricorn", gloss: "แพะทะเล", element: "earth" },
  { name: "Aquarius", gloss: "คนแบกหม้อน้ำ", element: "air" },
  { name: "Pisces", gloss: "ปลา", element: "water" },
];
