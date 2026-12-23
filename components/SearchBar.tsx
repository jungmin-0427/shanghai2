"use client";

import { Search, X } from "lucide-react";

// 토스는 기존 색과 그림자를 유지하고, 웹은 그림자 없이 포커스될 때만 붉은색을 써요.
const inputStyle = process.env.NEXT_PUBLIC_TOSS_BUILD === "1"
  ? "shadow-sm border-red-300 focus:ring-2 focus:ring-red-400 focus:border-red-400"
  : "border-gray-200 focus:border-red-300";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = "장소·지역·음식 검색 (예: 예원 딤섬)",
}: SearchBarProps) {
  return (
    <div className="relative flex items-center">
      <Search className="absolute left-3 w-4 h-4 text-gray-400 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="장소 검색"
        className={`w-full pl-9 pr-9 py-3 bg-white border-2 rounded-xl text-sm text-gray-800 placeholder-gray-400 transition-colors focus:outline-none ${inputStyle}`}
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-3 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="검색어 지우기"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
