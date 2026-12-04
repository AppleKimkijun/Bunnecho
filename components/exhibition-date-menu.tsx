"use client";

import { useEffect, useState } from "react";
import { exhibitionDates, isExhibitionDate, type ExhibitionDate } from "@/lib/exhibition-dates";

export function ExhibitionDateMenu() {
  const [selected, setSelected] = useState<ExhibitionDate>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/exhibition?selection=1", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Date unavailable");
        const { date } = await response.json();
        if (isExhibitionDate(date) && !controller.signal.aborted) setSelected(date);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("전시 날짜를 불러오지 못했어요.");
      });
    return () => controller.abort();
  }, []);

  async function selectDate(date: ExhibitionDate) {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/exhibition?date=${date}`, { method: "PATCH" });
      if (!response.ok) throw new Error("Date change failed");
      setSelected(date);
    } catch {
      setError("날짜를 바꾸지 못했어요.");
    } finally {
      setPending(false);
    }
  }

  return (
    <nav aria-label="Bunnecho exhibition dates" className="absolute right-[1.9%] top-[7.13%] z-40 w-[233px] space-y-[10px] rounded-[6px] bg-white/55 px-[14px] py-[10px] text-[13px] leading-4 tracking-[-0.25px] text-[#666]">
      <a href="/share-face" target="_blank" rel="noopener noreferrer" className="block hover:text-[#8b5275]">
        Bunnecho&apos;s Hideout...♡
      </a>
      <hr className="border-[#797979]/70" />
      <p>Look who stopped by!</p>
      <p className="flex justify-between">The Photo Wall~♫ <span aria-hidden="true">⇧⌘♡</span></p>
      <hr className="border-[#797979]/70" />
      <div className="space-y-[6px]">
        {exhibitionDates.map((date) => (
          <button
            key={date}
            type="button"
            aria-pressed={selected === date}
            disabled={pending}
            onClick={() => void selectDate(date)}
            className="group flex w-full items-center justify-between rounded px-1 -mx-1 text-left hover:bg-[#f9deed]/70 hover:text-[#8b5275] focus-visible:outline-2 focus-visible:outline-[#a86a92] aria-pressed:text-[#8b5275] motion-safe:transition-colors"
          >
            Dec {Number(date.slice(-2))}...
            <span aria-hidden="true" className="-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 group-aria-pressed:translate-x-0 group-aria-pressed:opacity-100 motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out">➜</span>
          </button>
        ))}
      </div>
      {error && <p role="status">{error}</p>}
    </nav>
  );
}
