import type { Place } from "@/data/places";

function hasPoiId(place: Place): boolean {
  return Boolean(place.amapPoiId && place.amapPoiId.trim().length > 0);
}

function getNativeUrl(place: Place): string {
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const scheme = isIOS ? "iosamap" : "androidamap";

  // 1순위: POI ID → 정확한 장소 상세 페이지
  if (place.amapPoiId?.trim()) {
    return `${scheme}://poi/detail?poiUid=${encodeURIComponent(place.amapPoiId.trim())}&dev=0&src=shanghaicok`;
  }

  // 2순위: 좌표 → 현재위치와 무관하게 정확한 위치로 이동
  const loc = place.amapLocation?.trim();
  if (loc) {
    const [lon, lat] = loc.split(",");
    const name = encodeURIComponent(place.nameZh);
    return `${scheme}://viewMap?sourceApplication=shanghaicok&poiname=${name}&lat=${lat}&lon=${lon}&dev=0`;
  }

  // 3순위: 키워드 검색 (좌표 없는 장소)
  const keywords = encodeURIComponent(place.addressZh ?? place.nameZh);
  return `${scheme}://poi?keywords=${keywords}&dev=0`;
}

function getWebFallbackUrl(place: Place): string {
  const address = encodeURIComponent(place.addressZh ?? place.nameZh);
  return `https://uri.amap.com/search?keyword=${address}`;
}

export function isAndroidApp(): boolean {
  if (typeof navigator === "undefined") return false;
  return /ShanghaikokApp\/Android/i.test(navigator.userAgent);
}

function isTossWebView(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean((window as unknown as { ReactNativeWebView?: unknown }).ReactNativeWebView);
}

export function openAmap(place: Place): void {
  // 토스 미니앱 WebView 안에서는 커스텀 스킴(iosamap://, androidamap://)이 인앱 브라우저로
  // 가로채져 느리고 위치 권한 팝업까지 뜨므로, Device.openURL로 기기 외부(고덕지도 앱)에서 열어요.
  if (isTossWebView()) {
    // Load the native bridge only when requested; the page can render without it.
    import("@apps-in-toss/web-framework")
      .then(({ Device }) => Device.openURL(getAmapUrl(place)))
      .catch(() => {});
    return;
  }

  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);

  // 안드로이드 앱 내부인 경우, 네이티브 웹뷰의 Intent 인터셉트가 작동하도록 바로 주입하고 반환 (타이머 리다이렉션 버그 차단)
  if (isAndroidApp()) {
    window.location.href = getNativeUrl(place);
    return;
  }

  if (!isIOS && !isAndroid) {
    window.open(getWebFallbackUrl(place), "_blank");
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
      window.location.href = getWebFallbackUrl(place);
    }
  }, 2000);
}

export function getAmapUrl(place: Place): string {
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
  const query = encodeURIComponent(`${place.nameZh} ${place.addressZh ?? "上海"}`);
  return `https://uri.amap.com/search?keyword=${query}&src=shanghaicok`;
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
