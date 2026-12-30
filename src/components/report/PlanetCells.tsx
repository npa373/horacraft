"use client";

import { useLang } from "../Lang";

/** ชื่อราศีในตาราง ภาษาอังกฤษใช้ตัวย่อบนจอแคบเพราะชื่อเต็มยาวเกินจอ */
export function SignCell({ sign }: { sign: number }) {
  const { lang, n } = useLang();
  if (lang === "th") return n.sign(sign);
  return (
    <>
      <abbr title={n.sign(sign)} className="no-underline sm:hidden">
        {n.signShort(sign)}
      </abbr>
      <span className="max-sm:hidden">{n.sign(sign)}</span>
    </>
  );
}
