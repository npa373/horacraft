import type { Metadata } from "next";
import { LogoMark } from "@/components/Logo";
import { htmlClass } from "@/components/pages/fonts";
import { siteViewport } from "@/components/pages/metadata";
import "./globals.css";

export const metadata: Metadata = { title: "ไม่พบหน้านี้ / Page not found | HoraCraft" };
export const viewport = siteViewport;

/** หน้า 404 ของทั้งเว็บ ไม่รู้ภาษาของผู้เปิด จึงแสดงสองภาษา */
export default function GlobalNotFound() {
  return (
    <html lang="th" className={htmlClass}>
      <body className="flex min-h-dvh flex-col">
        <main className="shell grid flex-1 place-content-center justify-items-center gap-4 py-24 text-center">
          <LogoMark className="size-16" />
          <h1 className="text-2xl">ไม่พบหน้านี้</h1>
          <p className="text-mist">ลิงก์อาจพิมพ์ผิดหรือถูกย้ายไปแล้ว</p>
          <p lang="en" className="text-mist">
            Page not found. The link may be mistyped or the page may have moved.
          </p>
          {/* โหลดหน้าใหม่ทั้งหน้า เพราะหน้านี้อยู่นอก root layout ของทุกภาษา */}
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="btn btn-gold">
              กลับไปหน้าแรก
            </a>
            <a href="/en" lang="en" className="btn btn-line">
              Go to the home page
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
