import { readingMetadata } from "@/components/pages/metadata";
import { ReadingView } from "@/components/report/ReadingView";

export const metadata = readingMetadata("en");

export default function ReadingPage() {
  return <ReadingView />;
}
