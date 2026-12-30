import type { Lang } from "./i18n";

export const SITE_NAME = "HoraCraft";
export const SITE_TAGLINE: Record<Lang, string> = {
  th: "ศาสตร์แห่งดวงดาว สู่แผนที่ชีวิตของคุณ",
  en: "From the stars, a map of your life",
};

export const SITE_DESCRIPTION: Record<Lang, string> = {
  th: "ผูกดวงไทย สากล และจีน (ปาจื้อ) จากวัน เวลา และสถานที่เกิดจริง อ่านลัคนาราศี การเงิน ความรัก สุขภาพ ครอบครัว ทักษาชื่อ และแผนที่ชีวิตตามดาวเสวยอายุ ฟรี ไม่ต้องสมัครสมาชิก",
  en: "Free Thai, Western and Chinese (BaZi) birth charts from your real date, time and place of birth. Read your Ascendant, money, love, health, family, name analysis and life timeline. No sign-up.",
};

/** ตั้ง NEXT_PUBLIC_SITE_URL เมื่อใช้โดเมนของตัวเอง ถ้าไม่ตั้งจะใช้โดเมนหลักที่ Vercel ให้มา */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const DISCLAIMER: Record<Lang, string> = {
  th: "คำทำนายนี้เป็นแนวทางประกอบการตัดสินใจตามศาสตร์โหราศาสตร์ โปรดใช้วิจารณญาณ และปรึกษาผู้เชี่ยวชาญในเรื่องสุขภาพ การเงิน และกฎหมาย",
  en: "These readings are astrological guidance to support your decisions. Please use your own judgement and consult a professional on health, financial and legal matters.",
};
