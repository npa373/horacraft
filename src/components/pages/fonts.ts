import { IBM_Plex_Sans_Thai, Noto_Serif_Thai } from "next/font/google";

const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-noto-serif-thai",
  subsets: ["thai", "latin"],
  display: "swap",
});

export const htmlClass = `${plexThai.variable} ${notoSerifThai.variable} antialiased`;
