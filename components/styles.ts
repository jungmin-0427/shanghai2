/**
 * 상하이콕 웹 디자인 기준
 *
 * 빨강은 두 가지만 써요.
 * - 채운 빨강(red-500): 화면에서 가장 중요한 행동, 선택된 항목, 강조 글자
 * - 연한 빨강(red-50 배경 + red-400 글자): 추천 코스·전체 보기 같은 이동과 공유
 *
 * 주요 버튼 옆의 보조 행동(주소 복사, 기사님께 보여주기)은 연회색 배경에 검정 글자를 써요.
 *
 * 버튼은 모서리 12px, 글자 medium이에요. 주요 버튼은 48px, 보조 버튼은 44px 높이예요.
 * 홈·탐색 상단은 배경색 없이 검색창 테두리(red-400, 포커스 red-500)로만 포인트를 줘요.
 * 경고 문구는 읽기 쉽게 진한 빨강(red-800)을, 카테고리 배지는 구분용 색을 그대로 써요.
 */
const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";

/** 토스는 새 디자인을 켜기 전까지 기존 스타일을 유지해요. */
export const webStyle = (web: string, toss: string) => (isToss ? toss : web);

const button = "flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl font-medium transition-colors disabled:opacity-50";
const soft = "bg-red-50 text-red-400 hover:bg-red-100 active:bg-red-100";

export const primaryButton = `${button} h-12 px-5 text-[15px] bg-red-500 text-white hover:bg-red-600 active:bg-red-700`;
const secondary = `${button} h-11 px-2 text-[13px] min-[360px]:text-sm`;
export const neutralButton = `${secondary} bg-gray-100 text-gray-900 hover:bg-gray-200 active:bg-gray-200`;
export const softButton = `${secondary} ${soft}`;
/** 알약·배너처럼 모양이 다른 곳에 쓰는 연한 빨강 */
export const softRed = soft;

export const accentText = webStyle("text-red-500", "text-red-800");
export const mutedText = webStyle("text-gray-500", "text-gray-400");
