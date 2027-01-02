import { useState } from "react";
import { Flag, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { placesCopy, toggleWant, usePlaceIds } from "@/lib/my-places";
import { extras, fill, toggleFavourite, useFavourites } from "@/lib/voice-extras";

/** Heart (My Favourites) and flag (I Want to Go) buttons shown with every restaurant. */
export function PlaceButtons({ id, name, speak }: { id: string; name: string; speak: (text: string) => Promise<unknown> }) {
  const lang = useLang();
  const x = extras(lang);
  const c = placesCopy(lang);
  const isFav = useFavourites().includes(id);
  const isWant = usePlaceIds("want_to_go").includes(id);
  const [status, setStatus] = useState("");
  const tell = (m: string) => { setStatus(m); void speak(m); };
  return (
    <div className="mt-3 space-y-1">
      <div className="flex flex-wrap gap-2">
        <Button
          size="lg" variant="outline" aria-pressed={isFav} aria-label={fill(isFav ? x.removeFav : x.saveFav, { name })}
          className="min-h-12 border-2 border-fav text-fav hover:bg-fav-soft hover:text-fav aria-pressed:bg-fav aria-pressed:text-primary-foreground"
          onClick={() => tell(fill(toggleFavourite(id) ? x.savedFav : x.removedFav, { name }))}
        >
          <Heart aria-hidden="true" className={isFav ? "fill-current" : ""} /> {c.favShort}
        </Button>
        <Button
          size="lg" variant="outline" aria-pressed={isWant} aria-label={fill(isWant ? c.removeWant : c.addWant, { name })}
          className="min-h-12 border-2 border-want text-want hover:bg-want-soft hover:text-want aria-pressed:bg-want aria-pressed:text-primary-foreground"
          onClick={() => tell(fill(toggleWant(id) ? c.wantAdded : c.wantRemoved, { name }))}
        >
          <Flag aria-hidden="true" className={isWant ? "fill-current" : ""} /> {c.wantShort}
        </Button>
      </div>
      <p role="status" className="min-h-6 text-base font-semibold">{status}</p>
    </div>
  );
}
