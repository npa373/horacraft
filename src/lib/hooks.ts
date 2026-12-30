"use client";

import { useSyncExternalStore } from "react";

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
