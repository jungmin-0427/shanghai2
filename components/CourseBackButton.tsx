"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

// 홈·탐색에서 들어왔을 때만 이전 화면이 앱 안에 있어요. 새로 열면 초기화돼요.
let enteredFromApp = false;

export function markCourseEntry() {
  enteredFromApp = true;
}

export default function CourseBackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      aria-label="뒤로 가기"
      onClick={() => (enteredFromApp ? router.back() : router.replace("/places"))}
      className="-ml-3 grid size-11 shrink-0 place-items-center rounded-full text-gray-900 hover:bg-gray-100 active:bg-gray-200"
    >
      <ChevronLeft className="size-6" aria-hidden="true" />
    </button>
  );
}
