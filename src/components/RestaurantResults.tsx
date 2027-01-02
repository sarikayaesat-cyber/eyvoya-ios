import { Link } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Stars } from "@/components/Stars";
import { PlaceButtons } from "@/components/PlaceButtons";
import { useLang, useT } from "@/lib/i18n";
import { fillCopy, homeCopy } from "@/lib/home-copy";
import { priceLabel, ratingText, type RestaurantWithStats } from "@/lib/restaurants";

export function RestaurantResults({ results, isLoading, speak }: {
  results: { r: RestaurantWithStats; km: number | null }[];
  isLoading: boolean;
  speak: (text: string) => Promise<unknown>;
}) {
  const tr = useT();
  const h = homeCopy(useLang());
  return (
    <section aria-labelledby="results-title" className="space-y-4">
      <h2 id="results-title" className="text-xl font-bold">
        {isLoading ? h.loadingList : fillCopy(h.count, { n: results.length })}
      </h2>
      <ul className="space-y-4">
        {results.map(({ r, km }) => (
          <li key={r.id} className="rounded-xl border-2 bg-card p-5">
            <h3 className="text-xl font-bold">
              <Link to="/restaurants/$id" params={{ id: r.id }} className="inline-flex min-h-11 items-center underline underline-offset-4">{r.name}</Link>
            </h3>
            <p className="text-muted-foreground">
              {r.cuisine} · {priceLabel(r.price_level)} · {r.city}
              {km != null && ` · ${tr("kmAway", { km: km.toFixed(1) })}`}
            </p>
            <dl className="mt-2 grid gap-x-3 gap-y-1 text-base sm:grid-cols-[7rem_1fr]">
              <dt className="font-bold">{tr("address")}</dt><dd>{r.address}</dd>
              {r.food_categories && (<><dt className="font-bold">{tr("food")}</dt><dd>{r.food_categories}</dd></>)}
              {r.drinks && (<><dt className="font-bold">{tr("drinks")}</dt><dd>{r.drinks}</dd></>)}
              {r.desserts && (<><dt className="font-bold">{tr("desserts")}</dt><dd>{r.desserts}</dd></>)}
            </dl>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Stars value={r.avgRating} label={ratingText(r.avgRating, r.reviewCount)} />
              <span aria-hidden="true" className="font-semibold">{r.avgRating?.toFixed(1) ?? "–"} ({r.reviewCount})</span>
              <Button variant="outline" size="sm" className="ml-auto" onClick={() => void speak(`${r.name}. ${r.cuisine}. ${ratingText(r.avgRating, r.reviewCount)}. ${r.description}`)}>
                <Volume2 aria-hidden="true" /> {tr("listen")}<span className="sr-only"> {r.name}</span>
              </Button>
            </div>
            <PlaceButtons id={r.id} name={r.name} speak={speak} />
          </li>
        ))}
      </ul>
      {!isLoading && results.length === 0 && <p role="status">{h.noMatch}</p>}
    </section>
  );
}