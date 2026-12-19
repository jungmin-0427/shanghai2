export type RetentionSurface = "course" | "shared_course" | "saved_list" | "home_shortcut";
type RetentionEvent =
  | "course_share_link_open"
  | "course_share_used"
  | "course_place_saved"
  | "saved_place_open"
  | "saved_place_address_copy"
  | "saved_place_map_open";

export function trackRetention(event: RetentionEvent, surface: RetentionSurface) {
  const params = { surface };
  if (process.env.NEXT_PUBLIC_TOSS_BUILD === "1") {
    void import("@apps-in-toss/web-framework")
      .then(({ Analytics }) => {
        const log = { log_name: event, ...params };
        return event === "course_share_link_open" ? Analytics.screen(log) : Analytics.click(log);
      })
      .catch(() => {});
    return;
  }

  const { gtag } = window as Window & { gtag?: (command: string, name: string, data: typeof params) => void };
  gtag?.("event", event, params);
}
