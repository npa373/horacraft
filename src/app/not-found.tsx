import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="shell grid flex-1 place-content-center justify-items-center gap-4 py-24 text-center">
      <LogoMark className="size-16" />
      <h1 className="text-2xl">ไม่พบหน้านี้</h1>
      <p className="text-mist">ลิงก์อาจพิมพ์ผิดหรือถูกย้ายไปแล้ว</p>
      <Link href="/" className="btn btn-gold mt-2">
        กลับไปหน้าแรก
      </Link>
    </main>
  );
}
