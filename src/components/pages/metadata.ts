import type { Metadata, Viewport } from "next";
import { homePath, readingPath, translator, type Lang } from "@/lib/i18n";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

const KEYWORDS: Record<Lang, string[]> = {
  th: [
    "ดูดวง", "โหราศาสตร์ไทย", "ลัคนาราศี", "ผูกดวง", "ดวงกำเนิด", "ทักษาชื่อ",
    "ดาวเสวยอายุ", "ดูดวงฟรี", "HoraCraft",
  ],
  en: [
    "Thai astrology", "birth chart", "natal chart", "sidereal astrology", "BaZi calculator",
    "four pillars", "Rising sign", "free horoscope", "HoraCraft",
  ],
};

const alternates = (lang: Lang, path: (lang: Lang) => string): Metadata["alternates"] => ({
  canonical: path(lang),
  languages: { th: path("th"), en: path("en"), "x-default": path("th") },
});

export function siteMetadata(lang: Lang): Metadata {
  const t = translator(lang);
  const title = `${SITE_NAME} | ${SITE_TAGLINE[lang]}`;
  const description = SITE_DESCRIPTION[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} ${t("ดูดวงโหราศาสตร์ไทย", "Thai, Western and Chinese birth charts")} | ${SITE_TAGLINE[lang]}`,
      template: `%s | ${SITE_NAME}`,
    },
    description,
    applicationName: SITE_NAME,
    keywords: KEYWORDS[lang],
    alternates: alternates(lang, homePath),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: t("th_TH", "en_US"),
      alternateLocale: t("en_US", "th_TH"),
      url: homePath(lang),
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
    formatDetection: { telephone: false, date: false, address: false },
  };
}

export function readingMetadata(lang: Lang): Metadata {
  const t = translator(lang);
  return {
    title: t("ผลการอ่านดวง", "Your reading"),
    description: t(
      "ผลการผูกดวงและคำทำนายเฉพาะบุคคลตามหลักโหราศาสตร์ไทย",
      "Your birth chart and personal reading in Thai, Western and Chinese astrology",
    ),
    alternates: alternates(lang, readingPath),
    // หน้าผลเป็นข้อมูลเฉพาะบุคคล ไม่ให้เครื่องมือค้นหาเก็บ
    robots: { index: false, follow: true },
  };
}

export const siteViewport: Viewport = {
  themeColor: "#0B1120",
  colorScheme: "dark",
};
