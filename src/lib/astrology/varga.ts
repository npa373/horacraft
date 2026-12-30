import { mod } from "./constants";

/** ดวงย่อยจากการแบ่งราศี: นวางค์ (เก้าส่วน) และตรียางค์ (สามส่วน) */
export interface VargaPosition {
  sign: number;
  degree: number;
}

/** นวางค์: ส่วนละ 3°20′ นับต่อเนื่องจากเมษ */
export function navamsa(longitude: number): VargaPosition {
  const scaled = mod(longitude, 360) * 9;
  return { sign: Math.floor(scaled / 30) % 12, degree: mod(scaled, 30) };
}

/** ตรียางค์: ส่วนละ 10° ตกราศีเดิม แล้วราศีที่ 5 และ 9 ซึ่งเป็นธาตุเดียวกัน */
export function trianga(longitude: number): VargaPosition {
  const lon = mod(longitude, 360);
  const sign = Math.floor(lon / 30);
  const degree = lon - sign * 30;
  return { sign: (sign + 4 * Math.floor(degree / 10)) % 12, degree: mod(degree * 3, 30) };
}

/** วรโคตมนวางค์: ราศีจักรกับนวางค์เป็นราศีเดียวกัน ถือว่าดาวมีกำลัง */
export const isVargottama = (longitude: number) =>
  navamsa(longitude).sign === Math.floor(mod(longitude, 360) / 30);

/** 27 นักษัตรฤกษ์ เริ่มที่อัศวินี ณ 0° เมษ ส่วนละ 13°20′ */
export const LUNAR_MANSIONS = [
  "อัศวินี", "ภรณี", "กฤติกา", "โรหิณี", "มฤคศิระ", "อารทรา", "ปุนัพสุ", "ปุษยะ", "อาศเลษา",
  "มาฆะ", "บุรพผลคุนี", "อุตรผลคุนี", "หัสตะ", "จิตรา", "สวาติ", "วิสาขะ", "อนุราธะ", "เชษฐะ",
  "มูละ", "บุรพาษาฒ", "อุตราษาฒ", "ศรวณะ", "ธนิษฐะ", "ศตภิษัช", "บุรพภัทรบท", "อุตรภัทรบท", "เรวดี",
] as const;

/** หมวดฤกษ์บนเก้าหมวด วนซ้ำสามรอบ */
export const MANSION_GROUPS = [
  "ทลิทโท", "มหัทธโน", "โจโร", "ภูมิปาโล", "เทศาตรี", "เทวี", "เพชฌฆาต", "ราชา", "สมโณ",
] as const;

export interface LunarMansion {
  /** 0–26 */
  index: number;
  /** บาทฤกษ์ 1–4 */
  pada: number;
  /** 0–8 */
  group: number;
}

export function lunarMansion(moonLongitude: number): LunarMansion {
  const pada = Math.floor((mod(moonLongitude, 360) * 3) / 10) % 108;
  const index = Math.floor(pada / 4);
  return { index, pada: (pada % 4) + 1, group: index % 9 };
}
