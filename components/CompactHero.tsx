"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { TIPS } from "@/components/HeroBanner";
import SearchBar from "@/components/SearchBar";
import TravelInfoChips from "@/components/TravelInfoChips";

// 날씨·환율 값이 바로 보이므로 버튼을 가리키는 팁은 빼요.
const TRAVEL_TIPS = TIPS.filter((tip) => !tip.includes("➡️"));

interface CompactHeroProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export default function CompactHero({ searchValue, onSearchChange }: CompactHeroProps) {
  const [tipIndex, setTipIndex] = useState(0);
  const isSearching = searchValue.trim() !== "";

  useEffect(() => {
    const timer = setInterval(() => setTipIndex((prev) => (prev + 1) % TRAVEL_TIPS.length), 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-gradient-to-b from-red-50 to-white px-4 pb-2 pt-1">
      {/* 검색 중에는 접어서 결과를 더 많이 보여줘요. */}
      <div
        inert={isSearching}
        className={`relative overflow-hidden transition-[height,opacity] duration-200 motion-reduce:transition-none ${isSearching ? "h-1 opacity-0" : "h-22"}`}
      >
        <div className="flex h-22 flex-col items-start justify-end gap-1.5 pb-1.5 pr-[118px]">
          <p className="rounded-2xl rounded-br-sm border border-amber-100 bg-amber-50 px-2.5 py-1 text-[11px] font-medium leading-snug text-gray-600">
            {TRAVEL_TIPS[tipIndex]}
          </p>
          <TravelInfoChips />
        </div>
        {/* 이미지 아래쪽 투명 여백만큼 내려서 발이 검색창 위에 닿게 해요. */}
        <Image
          src="/mascot2.png"
          alt=""
          width={150}
          height={150}
          loading="eager"
          className="pointer-events-none absolute -bottom-[43px] -right-6 max-w-none select-none"
        />
      </div>

      <SearchBar value={searchValue} onChange={onSearchChange} />
    </div>
  );
}
