import { Link } from "@tanstack/react-router";
import { Car, Footprints, Phone, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Stars } from "@/components/Stars";
import { getLang, langTag, t, useLang } from "@/lib/i18n";
import { mapsUrl } from "@/lib/navigation";
import type { CurrentLocation } from "@/lib/current-location";
import { eatCopy, eatKm, eatRating, type EatPick } from "@/lib/eat-today";

const TONES = {
  eat: { card: "border-eat", text: "text-eat", solid: "bg-eat text-white hover:bg-eat/90" },
  loc: { card: "border-loc", text: "text-loc", solid: "bg-loc text-primary-foreground hover:bg-loc/90" },
} as const;

/** One listed restaurant with only its real details: rating, address, distance, phone, reviews and directions. */
export function PlaceCard({ pick, index, tone, location, say }: {
  pick: EatPick;
  index: number;
  tone: keyof typeof TONES;
  location: CurrentLocation | null;
  say: (text: string) => Promise<unknown>;
}) {
  const lang = useLang();
  const c = eatCopy(lang);
  const k = TONES[tone];
  const { r, km } = pick;
  const dest = `${r.name}, ${r.address}`;
  const hl = langTag();
  const distance = km != null ? eatKm(km, lang) : location ? c.distNone : c.distShare;
  const id = `${tone}-card-${r.id}`;
  const readAloud = () => {
    const l = getLang();
    const cc = eatCopy(l);
    return say(`${r.name}. ${r.cuisine}. ${r.food_categories ? `${cc.menu}: ${r.food_categories}. ` : ""}${eatRating(r, l)}. ${t("address", {}, l)}: ${r.address}. ${km != null ? eatKm(km, l) : cc.distNone}. ${r.phone ? `${cc.phone}: ${r.phone}` : cc.phoneNone}. ${r.reviews.slice(0, 2).map((v) => `${v.author_name}: ${v.body}`).join(" ")}`);
  };
  return (
    <article aria-labelledby={id} className={`h-full rounded-xl border-2 bg-card p-4 text-start ${k.card}`}>
      <h4 id={id} className="text-xl font-bold">
        {index + 1}. <Link to="/restaurants/$id" params={{ id: r.id }} className="inline-flex min-h-11 items-center underline underline-offset-4">{r.name}</Link>
      </h4>
      <p className={`font-semibold ${k.text}`}>{r.cuisine}</p>
      {r.food_categories && <p><span className="font-bold">{c.menu}:</span> {r.food_categories}</p>}
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <Stars value={r.avgRating} label={eatRating(r, lang)} />
        <span className="font-semibold">{eatRating(r, lang)}</span>
      </div>
      <p className="mt-1"><span className="font-bold">{t("address", {}, lang)}:</span> {r.address}</p>
      <p>{distance}</p>
      <p><span className="font-bold">{c.phone}:</span> {r.phone || c.phoneNone}</p>
      {r.reviews.length > 0 && (
        <div className="mt-2">
          <p className="font-bold">{c.latest}</p>
          <ul className="space-y-1">
            {r.reviews.slice(0, 2).map((v) => <li key={v.id} className="break-words">{v.author_name} ({v.rating}/5): “{v.body}”</li>)}
          </ul>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" size="lg" className="min-h-12 border-2" onClick={() => void readAloud()}>
          <Volume2 aria-hidden="true" /> {t("listen", {}, lang)}<span className="sr-only"> {r.name}</span>
        </Button>
        {r.phone && (
          <Button asChild variant="outline" size="lg" className={`min-h-12 border-2 ${k.card}`}>
            <a href={`tel:${r.phone.replace(/\s/g, "")}`}><Phone aria-hidden="true" /> {c.call}<span className="sr-only"> {r.name}</span></a>
          </Button>
        )}
        <Button asChild size="lg" className={`min-h-12 ${k.solid}`}>
          <a href={mapsUrl(dest, "walking", hl, location)} target="_blank" rel="noopener noreferrer"><Footprints aria-hidden="true" /> {c.walk}<span className="sr-only"> {r.name}</span></a>
        </Button>
        <Button asChild size="lg" className="min-h-12">
          <a href={mapsUrl(dest, "driving", hl, location)} target="_blank" rel="noopener noreferrer"><Car aria-hidden="true" /> {c.drive}<span className="sr-only"> {r.name}</span></a>
        </Button>
      </div>
    </article>
  );
}
