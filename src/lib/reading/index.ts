import { ruleBasedProvider } from "./rule-based";
import type { ReadingProvider } from "./types";

export * from "./types";
export { TREND_LABEL } from "./timeline";

/**
 * แหล่งคำทำนายที่ใช้งานอยู่ หากจะใช้ AI API ให้เขียน ReadingProvider ตัวใหม่
 * (เรียก Route Handler ฝั่งเซิร์ฟเวอร์ เพื่อไม่ให้ API key หลุดมาที่เบราว์เซอร์) แล้วเปลี่ยนตรงนี้
 */
export const readingProvider: ReadingProvider = ruleBasedProvider;
