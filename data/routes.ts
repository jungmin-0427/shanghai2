type Stop = { placeId: string; walkFromPrevious?: string };

export type WalkingRoute = {
  id: string;
  title: string;
  description: string;
  duration: string;
  stops: Stop[];
  sources: { label: string; url: string }[];
};

// Walking ranges are estimates between the listed map pins; total time includes visits.
export const walkingRoutes: WalkingRoute[] = [
  {
    id: "old-town-bund",
    title: "예원에서 와이탄까지",
    description: "정원과 샤오롱바오로 시작해 난징동루를 지나 황푸강변에서 마치는 코스.",
    duration: "3~4시간",
    stops: [
      { placeId: "l2" },
      { placeId: "r1", walkFromPrevious: "5~10분" },
      { placeId: "s1", walkFromPrevious: "20~30분" },
      { placeId: "l1", walkFromPrevious: "15~25분" },
    ],
    sources: [
      { label: "상하이시 황푸강변 안내", url: "https://english.shanghai.gov.cn/en-CityTour/20250527/0ed4212054564179be6a914ba23c32b1.html" },
      { label: "상하이 관광청 난징동루 도보 코스", url: "https://www.meet-in-shanghai.net/en/guide/exploring-the-depths-of-huangpu-764091/" },
    ],
  },
  {
    id: "xintiandi-lanes",
    title: "신천지와 티엔쯔팡 골목",
    description: "K11에서 전시와 쇼핑을 즐기고, 신천지와 티엔쯔팡의 옛 골목을 걷는 코스.",
    duration: "3~4시간",
    stops: [
      { placeId: "s3" },
      { placeId: "l7", walkFromPrevious: "5~10분" },
      { placeId: "l6", walkFromPrevious: "25~40분" },
    ],
    sources: [
      { label: "K11·신천지·티엔쯔팡 도보 코스", url: "https://k.sina.com.cn/article_6402798006_17da2f1b600100lbkp.html" },
      { label: "상하이시 티엔쯔팡 방문 안내", url: "https://english.shanghai.gov.cn/en-ScenicSpots/20250220/07accc0710864d548ccc1edf621c353f.html" },
    ],
  },
  {
    id: "lujiazui-skyline",
    title: "루자주이 전망대 산책",
    description: "동방명주에서 출발해 정대광장에서 쉬고, 상하이 타워 전망대로 이어지는 코스.",
    duration: "3~4시간",
    stops: [
      { placeId: "l3" },
      { placeId: "s2", walkFromPrevious: "5~10분" },
      { placeId: "l8", walkFromPrevious: "10~20분" },
    ],
    sources: [
      { label: "상하이시 루자주이 관광 동선", url: "https://english.shanghai.gov.cn/en-CityTour/20250527/0ed4212054564179be6a914ba23c32b1.html" },
      { label: "정대광장 보행 연결 안내", url: "https://www.superbrandmall.com/cn/about-us" },
    ],
  },
];
