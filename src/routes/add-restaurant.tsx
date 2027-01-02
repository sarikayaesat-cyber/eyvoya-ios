import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { submissionSchema, withLocation, type Submission } from "@/lib/submission";
import { RESTAURANT_CONFIRMATION } from "@/lib/approval";
import { useSpeaker } from "@/lib/use-voice";
import { Volume2 } from "lucide-react";
import { restaurantsQuery } from "@/lib/restaurants";
import { useQuery } from "@tanstack/react-query";
import { STATES, stateOf, type StateCode } from "@/lib/australia";
import { COUNTRIES, countryByCode, findCity, locate } from "@/lib/locations";

export const Route = createFileRoute("/add-restaurant")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Add Your Restaurant — EYVOYA Australia" },
      { name: "description", content: "Restaurant and cafe owners anywhere in Australia: submit your restaurant to EYVOYA, the accessible restaurant guide." },
      { property: "og:title", content: "Add Your Restaurant — EYVOYA Australia" },
      { property: "og:description", content: "Submit your Australian restaurant or cafe to the accessible, voice-first restaurant guide." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AddRestaurant,
});

const empty: Submission = { name: "", address: "", contact_email: "", cuisine: "", food_categories: "", drinks: "", desserts: "" };

const fields: { key: keyof Submission; label: string; hint?: string; type?: string; optional?: boolean }[] = [
  { key: "name", label: "Restaurant name" },
  { key: "address", label: "Address", hint: "Street and suburb, e.g. 10 Hay Street" },
  { key: "contact_email", label: "Contact email", type: "email", hint: "Only our team sees this." },
  { key: "cuisine", label: "Cuisine type", hint: "e.g. Italian, Thai, Cafe" },
  { key: "food_categories", label: "Food categories", hint: "e.g. Pizza, Pasta, Salads" },
  { key: "drinks", label: "Drinks", optional: true, hint: "e.g. Coffee, Juices, Wine" },
  { key: "desserts", label: "Desserts", optional: true, hint: "e.g. Gelato, Cakes" },
];

function AddRestaurant() {
  const speaker = useSpeaker();
  const { data: restaurants = [] } = useQuery(restaurantsQuery);
  const [restaurantId, setRestaurantId] = useState("");
  const [form, setForm] = useState<Submission>(empty);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("AU");
  const [suburb, setSuburb] = useState("");
  const [cityOther, setCityOther] = useState(false);
  const [suburbOther, setSuburbOther] = useState(false);
  const cityInfo = cityOther ? undefined : findCity(country, city);
  const [stateCode, setStateCode] = useState<StateCode | "">("");
  const [errors, setErrors] = useState<Partial<Record<keyof Submission, string>>>({});
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const needState = country === "AU";
    const parsed = submissionSchema.safeParse(withLocation(form, city, needState ? stateCode : "", suburb, countryByCode(country)?.name ?? ""));
    const missing = !city.trim() ? "s-city" : needState && !stateCode ? "s-state" : !suburb.trim() ? "s-suburb" : "";
    if (missing) {
      const msg = "Please choose the country, city and suburb" + (needState ? ", and the state." : ".");
      setErrors({ address: msg });
      setStatus(msg);
      document.getElementById(missing)?.focus();
      return;
    }
    if (!parsed.success) {
      const errs: typeof errors = {};
      for (const i of parsed.error.issues) errs[i.path[0] as keyof Submission] ??= i.message;
      setErrors(errs);
      setStatus(`Please fix ${Object.keys(errs).length} problem${Object.keys(errs).length === 1 ? "" : "s"} in the form.`);
      document.getElementById(`s-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setErrors({});
    setSaving(true);
    setStatus("Sending…");
    const { error } = await supabase.from("restaurant_submissions").insert({ ...parsed.data, restaurant_id: restaurantId || null });
    setSaving(false);
    if (error) { setStatus("Sorry, we couldn't send your restaurant. Please try again."); return; }
    setDone(true);
    setStatus(RESTAURANT_CONFIRMATION);
    void speaker.speak(RESTAURANT_CONFIRMATION);
  };

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">
        <ArrowLeft aria-hidden="true" className="size-5" /> Back to restaurants
      </Link>
      <h1 className="text-3xl font-bold">Add Your Restaurant</h1>
      <p className="text-lg">Own a restaurant or cafe anywhere in Australia? Tell us about it. Our team checks every submission before it appears on EYVOYA.</p>
      <p role="status" aria-live={speaker.speaking ? "off" : "polite"} className="text-lg font-semibold">{status}</p>
      {status && <Button variant="outline" onClick={() => void speaker.speak(status)}><Volume2 aria-hidden="true" /> Listen to confirmation</Button>}
      {done ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={() => { setForm(empty); setCity(""); setStateCode(""); setCountry("AU"); setSuburb(""); setCityOther(false); setSuburbOther(false); setRestaurantId(""); setDone(false); setStatus(""); }}>Add another restaurant</Button>
          <Button size="lg" variant="outline" asChild><Link to="/">Back to restaurants</Link></Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5 rounded-xl border-2 border-primary p-5">
          <div className="space-y-1">
            <label htmlFor="submission-restaurant" className="text-lg font-semibold">New restaurant or restaurant changes</label>
            <select id="submission-restaurant" value={restaurantId} className="min-h-12 w-full rounded-md border-2 border-input bg-card px-3 text-lg" onChange={(e) => {
              setRestaurantId(e.target.value);
              const restaurant = restaurants.find((r) => r.id === e.target.value);
              const loc = restaurant ? locate(restaurant) : undefined;
              const sub = loc?.city?.suburbs.find((x) => restaurant && (restaurant.address + " " + restaurant.city).toLowerCase().includes(x.toLowerCase())) ?? "";
              setCountry(loc?.country ?? "AU");
              setCity(loc?.city?.name ?? restaurant?.city ?? ""); setCityOther(!!restaurant && !loc?.city);
              setSuburb(sub); setSuburbOther(false);
              setStateCode(restaurant && loc?.country === "AU" ? stateOf(restaurant) ?? "" : "");
              setForm(restaurant ? { name: restaurant.name, address: restaurant.address, contact_email: "", cuisine: restaurant.cuisine, food_categories: restaurant.food_categories, drinks: restaurant.drinks, desserts: restaurant.desserts } : empty);
            }}>
              <option value="">New restaurant application</option>
              {restaurants.map((r) => <option key={r.id} value={r.id}>Changes to {r.name}</option>)}
            </select>
          </div>
          {fields.map((f) => {
            const id = `s-${f.key}`;
            const err = errors[f.key];
            return (
              <div key={f.key} className="space-y-1">
                <label htmlFor={id} className="text-lg font-semibold">
                  {f.label}{f.optional ? " (optional)" : ""}
                </label>
                {f.hint && <p id={`${id}-hint`} className="text-muted-foreground">{f.hint}</p>}
                <Input
                  id={id}
                  type={f.type ?? "text"}
                  value={form[f.key]}
                  onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                  aria-invalid={!!err}
                  aria-describedby={[f.hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(" ") || undefined}
                  className="min-h-12 border-2 text-lg"
                />
                {err && <p id={`${id}-err`} className="font-semibold text-destructive">{err}</p>}
              </div>
            );
          })}
          <fieldset className="space-y-4 rounded-lg border-2 border-input p-4">
            <legend className="px-1 text-lg font-semibold">Restaurant location</legend>
            <div className="space-y-1">
              <label htmlFor="s-country" className="text-lg font-semibold">Country</label>
              <select id="s-country" value={country} className="min-h-12 w-full rounded-md border-2 border-input bg-card px-3 text-lg" onChange={(e) => {
                if (!countryByCode(e.target.value)?.available) { setStatus("More countries are coming soon. Please choose Australia or Turkey."); return; }
                setCountry(e.target.value); setCity(""); setSuburb(""); setStateCode(""); setCityOther(false); setSuburbOther(false);
              }}>
                {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="s-city" className="text-lg font-semibold">City</label>
              <select id="s-city" value={cityOther ? "__other" : city} className="min-h-12 w-full rounded-md border-2 border-input bg-card px-3 text-lg" onChange={(e) => {
                const v = e.target.value; setSuburb(""); setSuburbOther(false);
                if (v === "__other") { setCityOther(true); setCity(""); return; }
                setCityOther(false); setCity(v);
                const c = findCity(country, v); if (country === "AU" && c?.region) setStateCode(c.region as StateCode);
              }}>
                <option value="">Choose a city</option>
                {(countryByCode(country)?.cities ?? []).map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                <option value="__other">Other city or town</option>
              </select>
              {cityOther && (<>
                <label htmlFor="s-city-other" className="text-lg font-semibold">Type the city or town</label>
                <Input id="s-city-other" value={city} maxLength={60} onChange={(e) => setCity(e.target.value)} className="min-h-12 border-2 text-lg" />
              </>)}
            </div>
            {country === "AU" && (
              <div className="space-y-1">
                <label htmlFor="s-state" className="text-lg font-semibold">State or territory</label>
                <select id="s-state" value={stateCode} onChange={(e) => setStateCode(e.target.value as StateCode | "")} className="min-h-12 w-full rounded-md border-2 border-input bg-card px-3 text-lg">
                  <option value="">Choose a state or territory</option>
                  {STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
                </select>
              </div>
            )}
            <div className="space-y-1">
              <label htmlFor="s-suburb" className="text-lg font-semibold">Suburb</label>
              {cityInfo && !suburbOther ? (
                <select id="s-suburb" value={suburb} className="min-h-12 w-full rounded-md border-2 border-input bg-card px-3 text-lg" onChange={(e) => {
                  if (e.target.value === "__other") { setSuburbOther(true); setSuburb(""); } else setSuburb(e.target.value);
                }}>
                  <option value="">Choose a suburb in {cityInfo.name}</option>
                  {cityInfo.suburbs.map((x) => <option key={x} value={x}>{x}</option>)}
                  <option value="__other">Other {cityInfo.name} suburb</option>
                </select>
              ) : (
                <Input id="s-suburb" value={suburb} maxLength={60} onChange={(e) => setSuburb(e.target.value)} aria-describedby="s-suburb-hint" className="min-h-12 border-2 text-lg" />
              )}
              <p id="s-suburb-hint" className="text-muted-foreground">Customers can then find you by choosing this suburb.</p>
            </div>
          </fieldset>
          <Button type="submit" size="xl" disabled={saving} className="w-full sm:w-auto">
            {saving ? "Sending…" : "Submit restaurant"}
          </Button>
        </form>
      )}
    </div>
  );
}
