import type { Trend } from "@/lib/reading";

/** เส้นไอคอนจังหวะชีวิต ในกรอบ 24×24 ใช้ทั้งบนหน้าเว็บและการ์ด */
export const TREND_ICON: Record<Trend, string> = {
  rise: "M4 17 10 11 14 15 20 7M15 7H20V12",
  steady: "M3 12C6 7 9 7 12 12S18 17 21 12",
  guard: "M12 3 19 6V11C19 16 16 19 12 21 8 19 5 16 5 11V6Z",
};
