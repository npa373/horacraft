export const SITE_NAME = "HoraCraft";
export const SITE_TAGLINE = "ศาสตร์แห่งดวงดาว สู่แผนที่ชีวิตของคุณ";
export const SITE_DESCRIPTION =
  "ผูกดวงไทย สากล และจีน (ปาจื้อ) จากวัน เวลา และสถานที่เกิดจริง อ่านลัคนาราศี การเงิน ความรัก สุขภาพ ครอบครัว ทักษาชื่อ และแผนที่ชีวิตตามดาวเสวยอายุ ฟรี ไม่ต้องสมัครสมาชิก";

/** ตั้ง NEXT_PUBLIC_SITE_URL เมื่อใช้โดเมนของตัวเอง ถ้าไม่ตั้งจะใช้โดเมนหลักที่ Vercel ให้มา */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const DISCLAIMER =
  "คำทำนายนี้เป็นแนวทางประกอบการตัดสินใจตามศาสตร์โหราศาสตร์ โปรดใช้วิจารณญาณ และปรึกษาผู้เชี่ยวชาญในเรื่องสุขภาพ การเงิน และกฎหมาย";
