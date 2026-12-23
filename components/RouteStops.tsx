import { Footprints } from "lucide-react";
import { accentText } from "@/components/styles";
import PlaceCard from "@/components/PlaceCard";
import type { ToastData } from "@/components/Toast";
import { places } from "@/data/places";
import type { WalkingRoute } from "@/data/routes";
import type { RetentionSurface } from "@/lib/retentionEvents";

const placesById = new Map(places.map((place) => [place.id, place]));

export default function RouteStops({ route, onCopied, surface }: {
  route: WalkingRoute;
  onCopied: (toast: ToastData) => void;
  surface?: RetentionSurface;
}) {
  return (
    <>
      <ol className="space-y-3">
        {route.stops.map(({ placeId, walkFromPrevious }, index) => {
          const place = placesById.get(placeId);
          if (!place) return null;
          return (
            <li key={placeId}>
              {walkFromPrevious && (
                <p className="mb-2 flex items-center gap-1.5 pl-1 text-xs text-gray-600">
                  <Footprints className="size-4" aria-hidden="true" /> 이전 장소에서 도보 약 {walkFromPrevious}
                </p>
              )}
              <p className={`mb-1 pl-1 text-xs font-semibold ${accentText}`}>{index + 1}번째 방문</p>
              <PlaceCard place={place} onCopied={onCopied} surface={surface} />
            </li>
          );
        })}
      </ol>
      {process.env.NEXT_PUBLIC_TOSS_BUILD !== "1" && (
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 pl-1 text-xs text-gray-600">
          {route.sources.map(({ label, url }) => (
            <a key={url} href={url} rel="noreferrer" target="_blank" className="underline">{label}</a>
          ))}
        </div>
      )}
    </>
  );
}
