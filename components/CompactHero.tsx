"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import SearchBar from "@/components/SearchBar";
import TravelInfoChips from "@/components/TravelInfoChips";
import type { TravelInfo } from "@/lib/travelInfo";

const GREETING = "나를 눌러봐 👆";
// 마스코트 폭 안에 한 줄로 떠야 해서 "커피는 신천지 거리☕"보다 길지 않게 써요.
const LINES = [
  "야경은 와이탄! ✨",
  "배고파… 🥟",
  "예원은 밤에 🏮",
  "찰칵! 📸",
  "디즈니 미리 예매! 🎢",
  "커피는 신천지 거리☕",
  "쇼핑 가자 🛍️",
];

// 다른 탭에 다녀올 때마다 인사하지 않도록 앱을 연 뒤 한 번만 보여줘요.
// 토스는 탭을 옮길 때 페이지를 새로 열어서 세션 저장소에도 남겨요.
const GREETED_KEY = "mascot-greeted";
let greeted = false;

function wasGreeted() {
  try { return greeted || sessionStorage.getItem(GREETED_KEY) === "1"; } catch { return greeted; }
}

function rememberGreeting() {
  greeted = true;
  try { sessionStorage.setItem(GREETED_KEY, "1"); } catch {}
}

interface CompactHeroProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  info?: TravelInfo;
}

export default function CompactHero({ searchValue, onSearchChange, info }: CompactHeroProps) {
  const [bubbles, setBubbles] = useState<{ id: number; text: string }[]>([]);
  const nextId = useRef(0);
  const tapCount = useRef(0);

  function say(text: string) {
    const id = nextId.current++;
    // 연달아 누르면 함께 떠다니되 글자가 겹치지 않게 좌우 하나씩, 두 개까지만 보여줘요.
    setBubbles((prev) => [...prev, { id, text }].slice(-2));
  }

  useEffect(() => {
    if (wasGreeted()) return;
    const timer = setTimeout(() => {
      rememberGreeting();
      if (nextId.current === 0) say(GREETING);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="overflow-x-clip px-4 pb-2 pt-1">
      <div className="relative h-22">
        <div className="flex h-22 flex-col items-start justify-end gap-1.5 pb-2">
          <p className="pl-1 text-[13px] font-bold text-gray-800">지금 상하이는</p>
          <TravelInfoChips info={info} />
        </div>

        <button
          type="button"
          onClick={() => say(LINES[tapCount.current++ % LINES.length])}
          aria-label="마스코트에게 말 걸기"
          className="absolute bottom-0 right-0 h-22 w-[106px] touch-manipulation rounded-2xl"
        >
          {/* 이미지 아래쪽 투명 여백만큼 내려서 발이 검색창 위에 닿게 해요. */}
          <Image
            src="/mascot2.png"
            alt=""
            width={150}
            height={150}
            loading="eager"
            className="pointer-events-none absolute -bottom-[43px] -right-6 max-w-none select-none"
          />
        </button>

        {/* 마스코트 영역 안에서만 떠올라 상단바와 날씨·환율을 가리지 않아요. */}
        <div role="status" className="pointer-events-none absolute bottom-0 -right-3 h-22 w-[121px] [--sway:2px] min-[360px]:-right-2 min-[360px]:w-[140px] min-[360px]:[--sway:5px]">
          {bubbles.map(({ id, text }) => (
            <span
              key={id}
              onAnimationEnd={({ animationName }) => {
                if (animationName === "mascot-fade") setBubbles((prev) => prev.filter((bubble) => bubble.id !== id));
              }}
              className={`mascot-bubble absolute bottom-1 whitespace-nowrap rounded-full bg-gray-900/75 px-2 py-1 text-[10px] min-[360px]:text-[11px] font-medium leading-4 text-white ${id % 2 ? "right-0 [--direction:-1]" : "left-0"}`}
            >
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* 마스코트 이미지의 투명 여백보다 위에 있어야 눌러요. */}
      <div className="relative">
        <SearchBar value={searchValue} onChange={onSearchChange} />
      </div>
    </div>
  );
}
