import type { ReactNode } from "react";
import type { ReadingBlock } from "@/lib/reading";

/** ส่วนใหญ่ของรายงาน: หัวข้อค้างด้านซ้ายบนจอกว้าง เนื้อหาอยู่ขวา */
export function Section({
  id,
  title,
  subtitle,
  children,
}: {
  id: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-14 border-t border-line">
      <div className="shell grid gap-x-16 gap-y-10 py-14 md:py-20 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id={`${id}-title`} className="text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-mist">{subtitle}</p>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

export function ItemList({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((item) => (
        <li key={item} className="grid grid-cols-[1rem_1fr] gap-2.5">
          <span aria-hidden="true" className="mt-[0.85em] h-px w-3.5 bg-gold" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function Block({ block }: { block: ReadingBlock }) {
  return (
    <article>
      <h3 className="text-xl">{block.heading}</h3>
      {block.basis && <p className="mt-1 text-[0.9375rem] leading-relaxed text-gold">{block.basis}</p>}
      <div className="mt-3 grid max-w-[42rem] gap-4">
        {block.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {block.items && <ItemList items={block.items} />}
      </div>
    </article>
  );
}

export function BlockList({ blocks }: { blocks: readonly ReadingBlock[] }) {
  return (
    <div className="grid gap-10">
      {blocks.map((b) => (
        <Block key={b.heading} block={b} />
      ))}
    </div>
  );
}

/** ลูกศรของหัวข้อที่พับได้ ใช้ใน <summary> ของ <details className="group"> */
export function Chevron() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="size-3.5 shrink-0 fill-none stroke-gold transition-transform group-open:rotate-90"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5.5 3 10.5 8 5.5 13" />
    </svg>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded border border-line bg-surface px-4 py-3 text-[0.9375rem] leading-relaxed">
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 fill-none stroke-gold"
        strokeWidth={1.5}
        strokeLinecap="round"
      >
        <circle cx="10" cy="10" r="8" />
        <path d="M10 9.5V14M10 6.4V6.5" />
      </svg>
      <p>{children}</p>
    </div>
  );
}
