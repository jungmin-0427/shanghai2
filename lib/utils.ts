import type { Place, Category, Area } from "@/data/places";

const AREA_ALIASES: Partial<Record<Area, string[]>> = {
  신천지: ["신텐디", "新天地", "Xintiandi"],
  예원: ["豫园", "Yuyuan"],
  와이탄: ["외탄", "外滩", "Bund"],
  난징동루: ["南京东路", "East Nanjing Road"],
  인민광장: ["人民广场", "People's Square"],
  루자주이: ["陆家嘴", "Lujiazui"],
  티엔쯔팡: ["전자방", "田子坊", "Tianzifang"],
  홍차오: ["虹桥", "Hongqiao"],
  우캉루: ["武康路", "Wukang Road"],
};

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]+/gu, "");

export function filterPlaces(
  places: Place[],
  {
    query,
    category,
    area,
  }: {
    query: string;
    category: Category | "all";
    area: Area | "all";
  }
): Place[] {
  const eligible = places.filter((place) =>
    (category === "all" || place.category === category) && (area === "all" || place.area === area));
  const exact = normalize(query);
  if (!exact) return sortByPopularity(eligible);
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);

  return eligible.flatMap((place) => {
    const names = [place.nameKo, place.nameZh, ...(place.aliases ?? [])].map(normalize);
    const fields = [...names, ...[
      place.area, ...(AREA_ALIASES[place.area] ?? []), place.branch ?? "",
      place.addressZh ?? "", CATEGORY_LABEL[place.category], ...(place.tags ?? []),
    ].map(normalize)];
    const matches = fields.some((field) => field.includes(exact))
      || terms.every((term) => fields.some((field) => field.includes(term)));
    if (!matches) return [];
    const rank = names.includes(exact) ? 2 : names.some((name) => name.includes(exact)) ? 1 : 0;
    return [{ place, rank }];
  }).sort((a, b) => b.rank - a.rank || (b.place.popularity ?? 0) - (a.place.popularity ?? 0))
    .map(({ place }) => place);
}

export function sortByPopularity(places: Place[]): Place[] {
  return [...places].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
}

export const CATEGORY_LABEL: Record<string, string> = {
  landmark: "관광지",
  restaurant: "맛집",
  cafe: "카페",
  shopping: "쇼핑",
  hotel: "호텔",
  delivery: "배달",
};

export const CATEGORY_COLOR: Record<string, string> = {
  landmark: "bg-blue-100 text-blue-700",
  restaurant: "bg-orange-100 text-orange-700",
  cafe: "bg-amber-100 text-amber-700",
  shopping: "bg-pink-100 text-pink-700",
  hotel: "bg-purple-100 text-purple-700",
  delivery: "bg-emerald-100 text-emerald-800",
};

export const CATEGORY_EMOJI: Record<string, string> = {
  landmark: "🏛️",
  restaurant: "🍜",
  cafe: "☕",
  shopping: "🛍️",
  hotel: "🏨",
  delivery: "🛵",
};
