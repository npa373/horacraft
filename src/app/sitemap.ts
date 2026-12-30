import type { MetadataRoute } from "next";
import { homePath, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

const url = (lang: Lang) => new URL(homePath(lang), SITE_URL).href;

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { th: url("th"), en: url("en") };
  return (["th", "en"] as const).map((lang) => ({
    url: url(lang),
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }));
}
