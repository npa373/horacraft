"use client";

import { useSyncExternalStore } from "react";
import type { SystemMode } from "@/lib/reading";

const subscribeHash = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
  };
};

/** ส่วน #hash ของ URL, null ระหว่างเรนเดอร์ฝั่งเซิร์ฟเวอร์ */
export const useHash = (): string | null =>
  useSyncExternalStore(subscribeHash, () => window.location.hash, () => null);

const never = () => () => {};

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** วันที่ตามเครื่องของผู้ใช้ในรูป "2026-12-30", null ระหว่างเรนเดอร์ฝั่งเซิร์ฟเวอร์ */
export const useTodayKey = (): string | null => useSyncExternalStore(never, todayKey, () => null);

export function parseDayKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return { year, month, day };
}

const MODE_KEY = "horacraft-mode";
const MODES: readonly SystemMode[] = ["thai", "western", "chinese"];

/** โหมดที่อ่านล่าสุดในแท็บนี้ เพื่อให้สลับภาษาแล้วยังอยู่ระบบเดิม เก็บเฉพาะชื่อโหมด ไม่มีข้อมูลเกิด */
export function savedMode(): SystemMode {
  try {
    return MODES.find((m) => m === window.sessionStorage.getItem(MODE_KEY)) ?? "thai";
  } catch {
    return "thai"; // ฝั่งเซิร์ฟเวอร์ หรือเบราว์เซอร์ปิดการเก็บข้อมูล
  }
}

export function saveMode(mode: SystemMode) {
  try {
    window.sessionStorage.setItem(MODE_KEY, mode);
  } catch {
    // ไม่เป็นไร แค่จำโหมดข้ามภาษาไม่ได้
  }
}
