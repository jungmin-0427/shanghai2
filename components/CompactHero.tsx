"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { TIPS } from "@/components/HeroBanner";
import SearchBar from "@/components/SearchBar";
import TravelInfoChips from "@/components/TravelInfoChips";

const GREETING = "저를 누르면 여행 팁을 알려줄게요 👋";
// 날씨·환율 값이 바로 보이므로 버튼을 가리키는 팁은 빼요.
const TRAVEL_TIPS = TIPS.filter((tip) => !tip.includes("➡️"));

// 다른 탭에 다녀올 때마다 인사하지 않도록 앱을 연 뒤 한 번만 보여줘요.
let greeted = false;

interface CompactHeroProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export default function CompactHero({ searchValue, onSearchChange }: CompactHeroProps) {
  // count가 바뀌면 말풍선 애니메이션이 처음부터 다시 시작해요.
  const [speech, setSpeech] = useState<{ text: string; count: number } | null>(null);
  const tapCount = useRef(0);
  const mascotRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (greeted) return;
    const timer = setTimeout(() => {
      greeted = true;
      if (tapCount.current === 0) setSpeech({ text: GREETING, count: 0 });
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  function speak() {
    setSpeech({ text: TRAVEL_TIPS[tapCount.current % TRAVEL_TIPS.length], count: tapCount.current + 1 });
    tapCount.current += 1;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    mascotRef.current?.animate(
      [
        { transform: "none" },
        { transform: "scale(1.06, 0.9)", offset: 0.2 },
        { transform: "translateY(-7px) scale(0.97, 1.04)", offset: 0.5 },
        { transform: "scale(1.03, 0.96)", offset: 0.8 },
        { transform: "none" },
      ],
      { duration: 450, easing: "ease-out" },
    );
  }

  return (
    <div className="overflow-x-clip bg-gradient-to-b from-red-50 to-white px-4 pb-2 pt-1">
      <div className="relative h-22">
        <div className="flex h-22 flex-col items-start justify-end gap-1.5 pb-2">
          <p className={`pl-1 text-[13px] font-bold text-gray-800 transition-opacity ${speech ? "opacity-0" : ""}`}>지금 상하이는</p>
          <TravelInfoChips />
        </div>

        {/* 말풍선은 제목 자리에만 떠서 날씨·환율을 가리지 않아요. */}
        <div role="status" className="pointer-events-none absolute bottom-12 left-0 right-[114px] flex justify-end">
          {speech && (
            <p
              key={speech.count}
              onAnimationEnd={() => setSpeech(null)}
              className="mascot-speech relative break-keep rounded-2xl border border-amber-200 bg-amber-50 text-balance px-2.5 py-1 text-[11px] font-medium leading-snug text-gray-700 shadow-sm after:absolute after:-right-[5px] after:bottom-2 after:size-2 after:rotate-45 after:border-r after:border-t after:border-amber-200 after:bg-amber-50"
            >
              {speech.text}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={speak}
          aria-label="마스코트에게 여행 팁 듣기"
          className="absolute bottom-0 right-0 h-22 w-[106px] touch-manipulation rounded-2xl"
        >
          {/* 이미지 아래쪽 투명 여백만큼 내려서 발이 검색창 위에 닿게 해요. 발끝(71%)을 기준으로 튀어요. */}
          <Image
            ref={mascotRef}
            src="/mascot2.png"
            alt=""
            width={150}
            height={150}
            loading="eager"
            className="pointer-events-none absolute -bottom-[43px] -right-6 max-w-none origin-[50%_71%] select-none"
          />
        </button>
      </div>

      {/* 마스코트 이미지의 투명 여백보다 위에 있어야 눌러요. */}
      <div className="relative">
        <SearchBar value={searchValue} onChange={onSearchChange} />
      </div>
    </div>
  );
}
