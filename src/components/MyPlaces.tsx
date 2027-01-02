import { Link } from "@tanstack/react-router";
import { Flag, Heart, History, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { placesCopy, toggleWant, usePlaceIds } from "@/lib/my-places";
import type { RestaurantWithStats } from "@/lib/restaurants";
import { extras, fill, toggleFavourite, useFavourites } from "@/lib/voice-extras";

const TONES = {
  fav: { box: "border-fav bg-fav-soft", head: "bg-fav", card: "border-fav" },
  want: { box: "border-want bg-want-soft", head: "bg-want", card: "border-want" },
  recent: { box: "border-recent bg-recent-soft", head: "bg-recent", card: "border-recent" },
} as const;

/** Home section with the visitor's saved and recently opened places; each card opens the place directly. */
export function MyPlaces({ restaurants, tell }: { restaurants: RestaurantWithStats[]; tell: (message: string) => void }) {
  const lang = useLang();
  const c = placesCopy(lang);
  const x = extras(lang);
  const { user } = useAuth();
  const rows = (ids: string[]) => ids.map((id) => restaurants.find((r) => r.id === id)).filter((r): r is RestaurantWithStats => !!r);
  const favs = rows(useFavourites());
  const wants = rows(usePlaceIds("want_to_go"));
  const recents = rows(usePlaceIds("recent"));

  const group = (tone: keyof typeof TONES, titleId: string, title: string, icon: ReactNode, list: RestaurantWithStats[], empty: string, remove?: (r: RestaurantWithStats) => { label: string; run: () => void }) => (
    <section aria-labelledby={titleId} className={`overflow-hidden rounded-xl border-2 ${TONES[tone].box}`}>
      <h3 id={titleId} tabIndex={-1} className={`flex items-center gap-2 px-4 py-3 text-xl font-bold text-primary-foreground ${TONES[tone].head}`}>
        {icon} {title} <span className="sr-only">({list.length})</span>
      </h3>
      {list.length === 0 ? <p className="p-4">{empty}</p> : (
        <ul className="space-y-2 p-3">
          {list.map((r) => {
            const rm = remove?.(r);
            return (
              <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <Link
                  to="/restaurants/$id" params={{ id: r.id }} aria-label={fill(c.open, { name: r.name })}
                  className={`flex min-h-16 min-w-0 flex-col justify-center rounded-lg border-2 bg-card px-4 py-2 hover:bg-accent ${TONES[tone].card}`}
                >
                  <span className="break-words text-lg font-bold underline underline-offset-4">{r.name}</span>
                  <span className="break-words text-base text-muted-foreground">{[r.cuisine, r.city].filter(Boolean).join(" · ")}</span>
                </Link>
                {rm && (
                  <Button variant="outline" size="icon" aria-label={rm.label} className={`size-16 shrink-0 border-2 bg-card ${TONES[tone].card}`} onClick={rm.run}>
                    <X aria-hidden="true" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );

  return (
    <section aria-labelledby="my-places-title" className="space-y-4">
      <h2 id="my-places-title" tabIndex={-1} className="text-2xl font-bold">{c.title}</h2>
      <p className="text-base">
        {user ? c.accountNote : <>{c.guestNote} <Link to="/auth" className="font-semibold underline underline-offset-4">{c.signIn}</Link>.</>}
      </p>
      <div className="grid gap-4 lg:grid-cols-3">
        {group("fav", "fav-title", c.favTitle, <Heart aria-hidden="true" className="fill-current" />, favs, c.favEmpty, (r) => ({
          label: fill(x.removeFav, { name: r.name }),
          run: () => { toggleFavourite(r.id); tell(fill(x.removedFav, { name: r.name })); },
        }))}
        {group("want", "want-title", c.wantTitle, <Flag aria-hidden="true" className="fill-current" />, wants, c.wantEmpty, (r) => ({
          label: fill(c.removeWant, { name: r.name }),
          run: () => { toggleWant(r.id); tell(fill(c.wantRemoved, { name: r.name })); },
        }))}
        {group("recent", "recent-title", c.recentTitle, <History aria-hidden="true" />, recents, c.recentEmpty)}
      </div>
    </section>
  );
}
