import { getShanghaiDay } from "@/lib/travel";

export type RetentionSurface = "course" | "shared_course" | "saved_list" | "home_shortcut" | "place_card";
export type DestinationAction = "address_copy" | "map_open";
type RetentionEvent =
  | "destination_used"
  | "first_place_saved"
  | "hotel_pinned"
  | "shared_course_place_reused"
  | "course_share_link_open"
  | "course_share_used"
  | "course_place_saved"
  | "saved_place_open"
  | "saved_place_address_copy"
  | "saved_place_map_open";

export function getRetentionDay() {
  const { year, month, day } = getShanghaiDay();
  return Date.UTC(year, month - 1, day) / 86_400_000;
}

export function trackRetention(event: RetentionEvent, surface: RetentionSurface, action?: DestinationAction) {
  const params = action ? { surface, action } : { surface };
  if (process.env.NEXT_PUBLIC_TOSS_BUILD === "1") {
    void import("@apps-in-toss/web-framework")
      .then(({ Analytics }) => {
        const isScreen = event === "course_share_link_open";
        return Analytics.log({
          log_name: event,
          log_type: isScreen ? "screen" : "event",
          params: isScreen ? params : { ...params, event_type: "click" },
        });
      })
      .catch(() => {});
    return;
  }

  const { gtag } = window as Window & { gtag?: (command: string, name: string, data: typeof params) => void };
  gtag?.("event", event, params);
}
