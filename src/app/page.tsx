import { BirthForm } from "@/components/form/BirthForm";
import { SkyNow } from "@/components/SkyNow";
import { SITE_TAGLINE } from "@/lib/site";

const SECTIONS = [
  { title: "พื้นดวงชะตา", text: "ผังราศีจักร ลัคนาราศี ธาตุเจ้าเรือน บุคลิกเด่น และผลวิเคราะห์ชื่อ-นามสกุลตามทักษา" },
  { title: "การเงิน", text: "พื้นฐานทรัพย์ สไตล์การใช้จ่าย ช่องทางรายได้ จุดรั่วไหล และวิธีออมที่เข้ากับดวง" },
  { title: "ความรักและคู่ครอง", text: "รูปแบบความรัก ลักษณะคู่ที่ส่งเสริมกัน และสิ่งที่ควรระวังในการคบหา" },
  { title: "สุขภาพ", text: "จุดอ่อนตามธาตุ สัญญาณความเครียดที่ควรสังเกต และแนวทางดูแลตัวเอง" },
  { title: "ครอบครัว", text: "ความสัมพันธ์กับคนในบ้าน รากฐานความมั่นคง และเรื่องที่อยู่อาศัย" },
  { title: "แผนที่ชีวิต", text: "จังหวะขึ้น ทรงตัว และตั้งรับในแต่ละช่วงวัย พร้อมอายุที่เป็นจุดเปลี่ยนสำคัญ" },
];

const METHOD = [
  { title: "วันแบบไทย", text: "วันใหม่เริ่มเวลา 06:00 น. และแยกพุธกลางวันกับพุธกลางคืน" },
  { title: "ลัคนาจากพิกัดจริง", text: "คำนวณแบบนิรายนะ อายนางศะลาหิรี จากละติจูด ลองจิจูด และเขตเวลาในวันเกิด" },
  { title: "ทักษาและนามศาสตร์", text: "ตรวจอักษรทุกตัวในชื่อกับภูมิทั้งแปด ตั้งแต่บริวารถึงกาลกิณี" },
  { title: "ดาวเสวยอายุ", text: "รอบ 108 ปีตามมหาทักษา พร้อมดาวแทรก ใช้วางแผนที่ชีวิตเฉพาะบุคคล" },
];

export default function HomePage() {
  return (
    <main>
      <div className="shell grid gap-x-16 gap-y-10 pt-10 pb-16 md:pt-16 lg:grid-cols-[1fr_30rem] lg:pb-24">
        <div className="lg:pt-6">
          <h1 className="text-[2rem] leading-[1.45] xs:text-4xl xs:leading-[1.45] md:text-5xl md:leading-[1.4]">
            {/* สโลแกนมีสองวรรค ตัดบรรทัดที่ช่องไฟเท่านั้น */}
            {SITE_TAGLINE.split(" ").map((phrase) => (
              <span key={phrase} className="block">
                {phrase}
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-xl text-mist md:text-lg md:leading-[1.8]">
            ผูกดวงไทยจากวัน เวลา และสถานที่เกิดจริงของคุณ แล้วอ่านออกมาเป็นคำแนะนำที่ใช้ได้
            ตั้งแต่พื้นนิสัย เงิน ความรัก ไปจนถึงจังหวะชีวิตทุกช่วงวัย ฟรี ไม่ต้องสมัครสมาชิก
          </p>
          <div className="mt-12 hidden max-w-lg lg:block">
            <SkyNow />
          </div>
        </div>
        <section
          aria-label="กรอกข้อมูลเกิด"
          className="h-fit rounded-md border border-line bg-surface px-5 py-7 xs:px-7 md:p-9"
        >
          <BirthForm />
        </section>
      </div>

      <div className="shell pb-16 lg:hidden">
        <div className="mx-auto max-w-sm">
          <SkyNow />
        </div>
      </div>

      <section className="border-t border-line">
        <div className="shell grid gap-8 py-16 md:py-24 lg:grid-cols-[18rem_1fr] lg:gap-16">
          <h2 className="text-3xl">สิ่งที่คุณจะได้อ่าน</h2>
          <dl className="grid gap-x-12 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <div key={s.title} className="border-t border-line py-6">
                <dt className="font-serif text-xl font-medium">{s.title}</dt>
                <dd className="mt-1.5 text-mist">{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="shell grid gap-8 py-16 md:py-24 lg:grid-cols-[18rem_1fr] lg:gap-16">
          <h2 className="text-3xl">คำนวณตามหลักโหราศาสตร์ไทย</h2>
          <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {METHOD.map((m) => (
              <div key={m.title}>
                <dt className="font-medium text-gold">{m.title}</dt>
                <dd className="mt-1 text-mist">{m.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
