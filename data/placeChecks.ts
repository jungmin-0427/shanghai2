type PlaceCheck = {
  status: "public" | "official" | "check";
  source?: string;
  note: string;
};

/** 관리용 확인일. 화면에는 표시하지 않아요. */
export const PLACE_CHECKED_ON = "2026-12-19";

export const placeChecks: Partial<Record<string, PlaceCheck>> = {
  l1: { status: "public", source: "https://english.shanghai.gov.cn/en-CityTour/20250527/0ed4212054564179be6a914ba23c32b1.html", note: "주소는 지도 핀 기준이에요. 강변 주변 시설의 운영 시간은 각각 달라요." },
  l2: { status: "official", source: "https://english.shanghai.gov.cn/en-ScenicSpots/20231205/dc76893b94c248d195eaf7f4d44c6597.html", note: "지도는 푸유루 쪽 예원으로 연결돼요. 입장 시간과 휴원일을 확인하세요." },
  l3: { status: "official", source: "https://english.shanghai.gov.cn/en-ScenicSpots/20231205/19a5f5184eca45728fd57a4d4c8efc61.html", note: "전망대의 입장 시간과 티켓은 방문 전에 확인하세요." },
  l4: { status: "official", source: "https://www.shanghaidisneyresort.com/en/calendar/", note: "운영 시간이 날짜별로 달라요. 디즈니 공식 달력에서 방문일을 확인하세요." },
  l6: { status: "public", source: "https://english.shanghai.gov.cn/en-ScenicSpots/20250220/07accc0710864d548ccc1edf621c353f.html", note: "지도는 1번 입구로 연결돼요. 상점별 운영 시간은 달라요." },
  l7: { status: "public", source: "https://www.meet-in-shanghai.net/cn/attraction/xintiandi-297161/", note: "타이창루 쪽 보행 구역으로 연결돼요. 상점별 운영 시간은 달라요." },
  l8: { status: "official", source: "https://www.shanghaitower.com/shagnhai.html", note: "지도는 상하이 타워 건물로 연결돼요. 전망대의 입장 시간과 티켓을 확인하세요." },
  l14: { status: "public", source: "https://data.library.sh.cn/entity/road/hqge58l8kbitfxjk", note: "난징동루 거리 지점이에요. 보행자거리와는 지도 핀 위치가 달라요." },
  l15: { status: "public", source: "https://www.meet-in-shanghai.net/en/guide/exploring-the-depths-of-huangpu-764091/", note: "지도는 지하철역 대신 광장으로 연결돼요. 박물관 등 주변 시설은 운영 시간이 달라요." },
  r1: { status: "check", source: "https://www.yuyuantm.com.cn/news/detail-47.html", note: "성황묘점 주소는 확인했어요. 방문 전에 영업 시간을 확인하세요." },
  r2: { status: "check", source: "https://www.dintaifung.com.tw/store_world.php?cid=4", note: "고덕지도에 지점이 등록돼 있으나 브랜드 공식 목록에서 현재 영업을 확인하기 어려워요." },
  r10: { status: "check", source: "https://guide.michelin.com/sg/zh_CN/shanghai-municipality/shanghai/restaurant/de-xing-guan-guangdong-road", note: "광둥루 본점이에요. 방문 전에 영업 시간을 확인하세요." },
  r11: { status: "check", note: "톈진루 506번지 매장이에요. 방문 전에 영업 시간을 확인하세요." },
  c1: { status: "official", source: "https://www.starbucksreserve.com/locations/shanghai-roastery", note: "난징시루 로스터리예요. 방문 전에 영업 시간을 확인하세요." },
  c4: { status: "check", source: "https://arabica.com/locations?store=shanghai-wukang-lu", note: "우캉팅 1층 지점을 기준으로 안내해요. 방문 전에 영업 시간을 확인하세요." },
  s1: { status: "public", source: "https://www.meet-in-shanghai.net/en/guide/exploring-the-depths-of-huangpu-764091/", note: "지도는 난징동루 558번지 쪽 보행자거리로 연결돼요." },
  s3: { status: "check", note: "화이하이중루 300번지 아트몰이에요. 매장과 전시의 운영 시간을 각각 확인하세요." },
  h1: { status: "official", source: "https://www.fairmont.com/en/hotels/shanghai/fairmont-peace-hotel.html", note: "난징동루 20번지 호텔이에요. 체크인 안내는 예약 내역을 확인하세요." },
  h2: { status: "official", source: "https://www.hyatt.com/park-hyatt/en-US/shaph-park-hyatt-shanghai", note: "주소는 상하이 세계금융센터 1층 도착 기준이에요." },
  h5: { status: "official", source: "https://www.mandarinoriental.com/en/shanghai/pudong/contact-us", note: "푸동남루 111번지 호텔이에요. 체크인 안내는 예약 내역을 확인하세요." },
};
