import HomePage from "@/components/HomePage";
import { getTravelInfo } from "@/lib/travelInfo";

// 날씨·환율이 담긴 화면을 15분마다 새로 만들어요.
export const revalidate = 900;

export default async function Page() {
  // 토스는 빌드한 파일을 그대로 쓰기 때문에, 빌드 시점의 날씨가 굳지 않도록 기기에서 직접 불러와요.
  const info = process.env.NEXT_PUBLIC_TOSS_BUILD === "1" ? undefined : await getTravelInfo();
  return <HomePage info={info} />;
}
