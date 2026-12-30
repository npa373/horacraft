/**
 * โลโก้ HoraCraft: ตัว H เส้นเดี่ยวอยู่กลางวงโคจร มีดาวหนึ่งดวงบนวงนั้น
 * วาดในกรอบ 48×48 ใช้ร่วมกันทั้ง SVG และ canvas
 */
export const LOGO = {
  size: 48,
  stroke: 2,
  letter: "M17 14V34M31 14V34M17 24H31",
  orbit: { cx: 24, cy: 24, r: 20 },
  star: { cx: 38.1, cy: 9.9, r: 3.4 },
} as const;
