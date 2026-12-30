import { readingMetadata } from "@/components/pages/metadata";
import { ReadingView } from "@/components/report/ReadingView";

export const metadata = readingMetadata("th");

export default function ReadingPage() {
  return <ReadingView />;
}
