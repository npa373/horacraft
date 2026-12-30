"use client";

import { useEffect, useRef, useState } from "react";
import type { NatalChart } from "@/lib/astrology";
import type { Reading, SystemMode } from "@/lib/reading";
import { summaryText } from "@/lib/share/summary";
import { useLang } from "../Lang";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // เบราว์เซอร์ในแอปบางตัวไม่เปิดให้ใช้ Clipboard API
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

const FILE_NAME = "horacraft-card.png";

export function ShareActions({ chart, reading, mode }: { chart: NatalChart; reading: Reading; mode: SystemMode }) {
  const { lang, t } = useLang();
  const [copyState, setCopyState] = useState<"idle" | "done" | "failed">("idle");
  const [cardState, setCardState] = useState<"idle" | "working" | "failed">("idle");
  const [card, setCard] = useState<{ url: string; file: File } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!card) return;
    dialogRef.current?.showModal();
    return () => URL.revokeObjectURL(card.url);
  }, [card]);

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [copyState]);

  const copy = async () => {
    const ok = await copyText(summaryText(chart, reading, window.location.origin + (lang === "en" ? "/en" : ""), mode, lang));
    setCopyState(ok ? "done" : "failed");
  };

  const download = async () => {
    setCardState("working");
    try {
      const { renderCard } = await import("@/lib/share/card");
      const blob = await renderCard(chart, reading, window.location.host + (lang === "en" ? "/en" : ""), mode, lang);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = FILE_NAME;
      link.click();
      setCard({ url, file: new File([blob], FILE_NAME, { type: "image/png" }) });
      setCardState("idle");
    } catch {
      setCardState("failed");
    }
  };

  const canShare =
    card !== null && typeof navigator.canShare === "function" && navigator.canShare({ files: [card.file] });

  return (
    <div>
      <div className="flex flex-col gap-3 xs:flex-row xs:flex-wrap">
        <button type="button" className="btn btn-gold" onClick={download} disabled={cardState === "working"}>
          {cardState === "working" ? t("กำลังสร้างการ์ด", "Creating card") : t("ดาวน์โหลดการ์ดสรุปดวง (PNG)", "Download summary card (PNG)")}
        </button>
        <button type="button" className="btn btn-line" onClick={copy}>
          {copyState === "done" ? t("คัดลอกแล้ว", "Copied") : t("คัดลอกสรุปคำทำนาย", "Copy summary")}
        </button>
      </div>
      <p aria-live="polite" className="text-[0.9375rem] text-alert empty:hidden">
        {copyState === "failed" && t("เบราว์เซอร์นี้ไม่อนุญาตให้คัดลอก ลองเปิดหน้านี้ใน Chrome หรือ Safari", "This browser does not allow copying. Try opening this page in Chrome or Safari.")}
        {cardState === "failed" && t("สร้างการ์ดไม่สำเร็จ ลองอีกครั้ง หรือเปิดหน้านี้ใน Chrome หรือ Safari", "The card could not be created. Try again, or open this page in Chrome or Safari.")}
      </p>

      <dialog
        ref={dialogRef}
        aria-label={t("การ์ดสรุปดวง", "Summary card")}
        className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-md border border-line bg-surface p-5 text-ivory backdrop:bg-black/70"
        onClose={() => setCard(null)}
      >
        {card && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- ภาพสร้างจาก canvas ในเครื่องผู้ใช้ */}
            <img src={card.url} alt={t("การ์ดสรุปดวงของคุณ", "Your chart summary card")} width={1080} height={1920} className="mx-auto h-auto max-h-[60dvh] w-auto rounded" />
            <p className="mt-4 text-center text-[0.9375rem] leading-relaxed text-mist">{t("หากรูปไม่ดาวน์โหลดอัตโนมัติ แตะค้างที่รูปเพื่อบันทึก", "If the image does not download by itself, press and hold it to save.")}</p>
            <div className="mt-4 grid gap-3">
              {canShare && (
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={() => navigator.share({ files: [card.file] }).catch(() => undefined)}
                >{t("แชร์ไปยังแอปอื่น", "Share to another app")}</button>
              )}
              <button type="button" className="btn btn-line" onClick={() => dialogRef.current?.close()}>{t("ปิด", "Close")}</button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
