"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { matchRank } from "@/lib/places";

export interface ComboboxOption {
  id: string;
  label: string;
  detail?: string;
  terms: readonly string[];
}

interface Props {
  id: string;
  options: readonly ComboboxOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder: string;
  emptyText: string;
  invalid?: boolean;
  describedBy?: string;
}

export function Combobox({
  id,
  options,
  value,
  onChange,
  placeholder,
  emptyText,
  invalid = false,
  describedBy,
}: Props) {
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  /** null = ไม่ได้กำลังค้นหา ให้แสดงชื่อที่เลือกไว้ */
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const selected = options.find((o) => o.id === value);

  const results = useMemo(() => {
    if (!query) return options;
    return options
      .map((option) => ({ option, rank: matchRank(option.terms, query) }))
      .filter((r) => r.rank >= 0)
      .sort((a, b) => a.rank - b.rank)
      .map((r) => r.option);
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const show = () => {
    if (open) return;
    setOpen(true);
    setActive(Math.max(0, options.findIndex((o) => o.id === value)));
  };

  const close = () => {
    setOpen(false);
    setQuery(null);
  };

  const choose = (option: ComboboxOption) => {
    onChange(option.id);
    close();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      if (results.length === 0) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + results.length) % results.length);
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (results[active]) choose(results[active]);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  };

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && results[active] ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="field pr-10"
        placeholder={placeholder}
        value={query ?? selected?.label ?? ""}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={(e) => e.currentTarget.select()}
        onClick={show}
        onKeyDown={onKeyDown}
        onBlur={close}
      />
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 fill-none stroke-mist"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.5 6 8 10.5 12.5 6" />
      </svg>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto overscroll-contain rounded border border-[#4a5468] bg-raised py-1 shadow-xl shadow-black/40"
          // กันช่องกรอกเสียโฟกัสตอนกดเลือกหรือเลื่อนรายการ
          onMouseDown={(e) => e.preventDefault()}
        >
          {results.length === 0 && <li className="px-3.5 py-2.5 text-mist">{emptyText}</li>}
          {results.map((option, i) => (
            <li
              key={option.id}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={option.id === value}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-3.5 py-2 ${
                i === active ? "bg-gold/15" : ""
              }`}
              onMouseMove={() => setActive(i)}
              onClick={() => choose(option)}
            >
              <span className={option.id === value ? "text-gold" : ""}>{option.label}</span>
              {option.detail && <span className="text-right text-sm text-mist">{option.detail}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
