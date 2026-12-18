import type { Place } from "@/data/places";

function hasPoiId(place: Place): boolean {
  return Boolean(place.amapPoiId && place.amapPoiId.trim().length > 0);
}

function getNativeUrl(place: Place): string {
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const scheme = isIOS ? "iosamap" : "androidamap";

  // 좌표 → 현재위치와 무관하게 정확한 위치로 이동
  const loc = place.amapLocation?.trim();
  if (loc) {
    const [lon, lat] = loc.split(",");
    const name = encodeURIComponent(place.nameZh);
    return `${scheme}://viewMap?sourceApplication=shanghaicok&poiname=${name}&lat=${lat}&lon=${lon}&dev=0`;
  }

  // 좌표 없는 장소는 플랫폼별 검색 파라미터를 사용해요.
  const keyword = encodeURIComponent(place.addressZh ?? place.nameZh);
  return `${scheme}://poi?sourceApplication=shanghaicok&${isIOS ? "name" : "keywords"}=${keyword}&dev=0`;
}

export function isAndroidApp(): boolean {
  if (typeof navigator === "undefined") return false;
  return /ShanghaikokApp\/Android/i.test(navigator.userAgent);
}

export async function openAmap(place: Place): Promise<void> {
  if (process.env.NEXT_PUBLIC_TOSS_BUILD === "1") {
    const { Device } = await import("@apps-in-toss/web-framework");
    await Device.openURL(getAmapUrl(place, true));
    return;
  }

  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);

  // The official URI supports a direct POI on both platforms.
  if ((isIOS || isAndroid) && (place.amapUrl || hasPoiId(place))) {
    window.location.href = getAmapUrl(place, true);
    return;
  }

  // 안드로이드 앱 내부인 경우, 네이티브 웹뷰의 Intent 인터셉트가 작동하도록 바로 주입하고 반환 (타이머 리다이렉션 버그 차단)
  if (isAndroidApp()) {
    window.location.href = getNativeUrl(place);
    return;
  }

  if (!isIOS && !isAndroid) {
    if (!window.open(getAmapUrl(place), "_blank")) {
      throw new Error("AMap window could not be opened");
    }
    return;
  }

  let appOpened = false;

  const onBlur = () => { appOpened = true; };
  const onVisibility = () => { if (document.hidden) appOpened = true; };

  window.addEventListener("blur", onBlur, { once: true });
  document.addEventListener("visibilitychange", onVisibility, { once: true });

  // 네이티브 스킴으로 앱 실행 시도
  window.location.href = getNativeUrl(place);

  // 2초 후에도 앱 전환 미감지 → 앱 미설치로 판단, 웹 버전으로 폴백
  setTimeout(() => {
    window.removeEventListener("blur", onBlur);
    document.removeEventListener("visibilitychange", onVisibility);
    if (!appOpened) {
      window.location.href = getAmapUrl(place);
    }
  }, 2000);
}

export function getAmapUrl(place: Place, callNative = false): string {
  const native = callNative ? "&callnative=1" : "";
  if (place.amapUrl) {
    return place.amapUrl;
  }
  if (hasPoiId(place)) {
    return `https://uri.amap.com/poidetail?poiid=${encodeURIComponent(place.amapPoiId!.trim())}&src=shanghaicok${native}`;
  }
  const loc = place.amapLocation?.trim();
  if (loc) {
    const name = encodeURIComponent(place.nameZh);
    return `https://uri.amap.com/marker?position=${encodeURIComponent(loc)}&name=${name}&coordinate=gaode&src=shanghaicok${native}`;
  }
  const query = encodeURIComponent(`${place.nameZh} ${place.addressZh ?? "上海"}`);
  return `https://uri.amap.com/search?keyword=${query}&city=310000&src=shanghaicok${native}`;
}

export function getAmapDirectUrl(place: Place): string {
  if (place.amapUrl) {
    return place.amapUrl;
  }
  if (hasPoiId(place)) {
    return `https://uri.amap.com/poidetail?poiid=${encodeURIComponent(place.amapPoiId!.trim())}&src=shanghaicok`;
  }
  const loc = place.amapLocation?.trim();
  if (loc) {
    const name = encodeURIComponent(place.nameZh);
    return `https://uri.amap.com/marker?position=${encodeURIComponent(loc)}&name=${name}&coordinate=gaode&src=shanghaicok`;
  }
  const name = encodeURIComponent(place.nameZh);
  const address = encodeURIComponent(place.addressZh ?? "上海");
  return `https://uri.amap.com/search?keyword=${name}&address=${address}&src=shanghaicok`;
}
