"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "../Lang";

export interface NavItem {
  id: string;
  label: string;
}

/**
 * แถบนำทางระหว่างส่วน ใช้ปุ่มแทนลิงก์ #id
 * เพราะส่วน hash ของ URL ใช้เก็บข้อมูลเกิดอยู่
 */
export function SectionNav({ items }: { items: readonly NavItem[] }) {
  const { t } = useLang();
  const [active, setActive] = useState(items[0].id);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const update = () => {
      // ส่วนล่าสุดที่หัวข้อเลื่อนพ้นขอบล่างของแถบนำทางขึ้นไป
      const passed = items.filter((i) => {
        const top = document.getElementById(i.id)?.getBoundingClientRect().top;
        return top !== undefined && top <= 140;
      });
      setActive((passed.at(-1) ?? items[0]).id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  // เลื่อนแถบแนวนอนให้เห็นปุ่มที่กำลังอ่าน โดยไม่ขยับหน้าแนวตั้ง
  useEffect(() => {
    const list = listRef.current;
    const button = list?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!list || !button) return;
    list.scrollTo({ left: button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const go = (id: string) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <nav aria-label={t("ส่วนของคำทำนาย", "Sections of the reading")} className="sticky top-0 z-20 border-y border-line bg-midnight">
      <ul ref={listRef} className="shell scroll-quiet relative flex gap-1 overflow-x-auto">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <button
              type="button"
              data-id={item.id}
              aria-current={active === item.id ? "true" : undefined}
              onClick={() => go(item.id)}
              className={`min-h-14 border-b-2 px-3 whitespace-nowrap -outline-offset-2 md:px-4 ${
                active === item.id ? "border-gold text-ivory" : "border-transparent text-mist hover:text-ivory"
              }`}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
