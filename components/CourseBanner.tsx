import { ChevronRight } from "lucide-react";
import Link from "@/components/AppLink";
import { markCourseEntry } from "@/components/CourseBackButton";
import { softRed } from "@/components/styles";

/** 홈과 탐색에서 똑같이 쓰는 추천 코스 진입 배너 */
export default function CourseBanner({ className }: { className: string }) {
  return (
    <Link
      href="/routes"
      onClick={markCourseEntry}
      className={`${className} flex items-center justify-between px-4 text-sm h-12 rounded-xl font-medium ${softRed}`}
    >
      반나절 추천 코스 <ChevronRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
