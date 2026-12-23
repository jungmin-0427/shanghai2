"use client";

import Link from "@/components/AppLink";
import { usePathname } from "next/navigation";
import { Bookmark, Home, MapPin } from "lucide-react";

const navItems = [
  { href: "/", label: "홈", icon: Home },
  { href: "/places", label: "탐색", icon: MapPin },
  { href: "/saved", label: "내 장소", icon: Bookmark },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 safe-bottom">
      <div className="flex max-w-lg mx-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isPage = pathname === href;
          // 추천 코스는 탐색에 속한 화면이에요. 토스는 기존 표시를 유지해요.
          const active = isPage || (process.env.NEXT_PUBLIC_TOSS_BUILD !== "1" && href === "/places" && pathname.startsWith("/routes"));
          return (
            <Link
              key={href}
              href={href}
              aria-current={isPage ? "page" : active ? "true" : undefined}
              className={`flex-1 flex flex-col items-center gap-0.5 py-3 text-xs font-medium transition-colors
                ${active ? "text-red-500" : "text-gray-400 hover:text-gray-600"}`}
            >
              <Icon className={`w-5 h-5 ${active ? "stroke-[2.5]" : ""}`} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
