import type { Metadata } from "next";
import { ReadingView } from "@/components/report/ReadingView";

export const metadata: Metadata = {
  title: "ผลการอ่านดวง",
  description: "ผลการผูกดวงและคำทำนายเฉพาะบุคคลตามหลักโหราศาสตร์ไทย",
  alternates: { canonical: "/reading" },
  // หน้าผลเป็นข้อมูลเฉพาะบุคคล ไม่ให้เครื่องมือค้นหาเก็บ
  robots: { index: false, follow: true },
};

export default function ReadingPage() {
  return <ReadingView />;
}
