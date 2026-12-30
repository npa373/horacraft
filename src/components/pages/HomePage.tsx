import { BirthForm } from "@/components/form/BirthForm";
import { SkyNow } from "@/components/SkyNow";
import { translator, type Lang, type Translate } from "@/lib/i18n";

const sectionsOf = (t: Translate) => [
  { title: t("พื้นดวงชะตา", "Birth chart overview"), text: t("ผังราศีจักร ลัคนาราศี ธาตุเจ้าเรือน บุคลิกเด่น และผลวิเคราะห์ชื่อ-นามสกุลตามทักษา", "Your zodiac wheel, Ascendant, element, main character traits, and a name analysis by the Thaksa system") },
  { title: t("การเงิน", "Money"), text: t("พื้นฐานทรัพย์ สไตล์การใช้จ่าย ช่องทางรายได้ จุดรั่วไหล และวิธีออมที่เข้ากับดวง", "Your financial base, spending style, ways to earn, where money leaks, and saving habits that suit your chart") },
  { title: t("ความรักและคู่ครอง", "Love and partnership"), text: t("รูปแบบความรัก ลักษณะคู่ที่ส่งเสริมกัน และสิ่งที่ควรระวังในการคบหา", "Your pattern in love, the kind of partner who suits you, and what to watch for in relationships") },
  { title: t("สุขภาพ", "Health"), text: t("จุดอ่อนตามธาตุ สัญญาณความเครียดที่ควรสังเกต และแนวทางดูแลตัวเอง", "Weak points by element, signs of stress to notice, and ways to look after yourself") },
  { title: t("ครอบครัว", "Family"), text: t("ความสัมพันธ์กับคนในบ้าน รากฐานความมั่นคง และเรื่องที่อยู่อาศัย", "Relationships at home, foundations of security, and where you live") },
  { title: t("แผนที่ชีวิต", "Life map"), text: t("จังหวะขึ้น ทรงตัว และตั้งรับในแต่ละช่วงวัย พร้อมอายุที่เป็นจุดเปลี่ยนสำคัญ", "Rising, steady and guarded phases at each stage of life, with the ages of major turning points") },
];

const methodOf = (t: Translate) => [
  { title: t("วันแบบไทย", "The Thai day"), text: t("วันใหม่เริ่มเวลา 06:00 น. และแยกพุธกลางวันกับพุธกลางคืน", "A new day starts at 06:00, and Wednesday daytime is separate from Wednesday night") },
  { title: t("ลัคนาจากพิกัดจริง", "Ascendant from real coordinates"), text: t("คำนวณแบบนิรายนะ อายนางศะลาหิรี จากละติจูด ลองจิจูด และเขตเวลาในวันเกิด", "Sidereal calculation with the Lahiri ayanamsa, using latitude, longitude and the time zone on your birth date") },
  { title: t("ทักษาและนามศาสตร์", "Thaksa and name analysis"), text: t("ตรวจอักษรทุกตัวในชื่อกับภูมิทั้งแปด ตั้งแต่บริวารถึงกาลกิณี", "Checks every letter of your name against the eight positions, from Retinue to Misfortune") },
  { title: t("ดาวเสวยอายุ", "Ruling planets"), text: t("รอบ 108 ปีตามมหาทักษา พร้อมดาวแทรก ใช้วางแผนที่ชีวิตเฉพาะบุคคล", "The 108-year Maha Thaksa cycle with its sub-periods, used to draw your personal life map") },
];

export function HomePage({ lang }: { lang: Lang }) {
  const t = translator(lang);
  // สโลแกนมีสองวรรค ตัดบรรทัดระหว่างวรรคเท่านั้น
  const tagline = [t("ศาสตร์แห่งดวงดาว", "From the stars,"), t("สู่แผนที่ชีวิตของคุณ", "a map of your life")];
  return (
    <main>
      <div className="shell grid gap-x-16 gap-y-10 pt-10 pb-16 md:pt-16 lg:grid-cols-[1fr_30rem] lg:pb-24">
        <div className="lg:pt-6">
          <h1 className="text-[2rem] leading-[1.45] xs:text-4xl xs:leading-[1.45] md:text-5xl md:leading-[1.4]">
            {tagline.map((phrase) => (
              <span key={phrase} className="block">
                {phrase}
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-xl text-mist md:text-lg md:leading-[1.8]">{t("ผูกดวงไทยจากวัน เวลา และสถานที่เกิดจริงของคุณ แล้วอ่านออกมาเป็นคำแนะนำที่ใช้ได้ ตั้งแต่พื้นนิสัย เงิน ความรัก ไปจนถึงจังหวะชีวิตทุกช่วงวัย ฟรี ไม่ต้องสมัครสมาชิก", "A Thai birth chart from your real date, time and place of birth, read as advice you can use: character, money, love, and the rhythm of every stage of life. With Western and Chinese readings included. Free, no sign-up.")}</p>
          <div className="mt-12 hidden max-w-lg lg:block">
            <SkyNow />
          </div>
        </div>
        <section
          aria-label={t("กรอกข้อมูลเกิด", "Enter birth details")}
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
          <h2 className="text-3xl">{t("สิ่งที่คุณจะได้อ่าน", "What you will read")}</h2>
          <dl className="grid gap-x-12 sm:grid-cols-2">
            {sectionsOf(t).map((s) => (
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
          <h2 className="text-3xl">{t("คำนวณตามหลักโหราศาสตร์ไทย", "Calculated by Thai astrology")}</h2>
          <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {methodOf(t).map((m) => (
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
