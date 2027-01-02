import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, Volume2 } from "lucide-react";
import { useSpeaker } from "@/lib/use-voice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { restaurantsQuery, type RestaurantWithStats } from "@/lib/restaurants";
import { emptyRestaurantForm, restaurantForm, restaurantPayload, type RestaurantFormState } from "@/lib/admin-restaurants";
import { supabase } from "@/integrations/supabase/client";
import { FeedbackAdmin } from "@/components/FeedbackAdmin";
import { FEEDBACK_COPY } from "@/lib/feedback";
import { useLang } from "@/lib/i18n";
import { storeCopy } from "@/lib/store-copy";
import type { ReportReason } from "@/lib/review-safety";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Admin dashboard — EYVOYA" },
      { name: "description", content: "Manage restaurants and reviews on EYVOYA." },
      { property: "og:title", content: "Admin dashboard — EYVOYA" },
      { property: "og:description", content: "Manage restaurants and reviews." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { isAdmin, loading } = useAuth();
  const lang = useLang();
  if (loading) return <p role="status">Checking access…</p>;
  if (!isAdmin)
    return (
      <div>
        <h1 className="text-2xl font-bold">Admins only</h1>
        <p>Only the platform owner can open this dashboard.</p>
        <Button asChild className="mt-4"><Link to="/admin-login">Go to Admin Login</Link></Button>
      </div>
    );
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <Tabs defaultValue="overview">
        <TabsList className="h-auto flex-wrap">
          {([["overview","Overview"],["restaurants","Restaurants"],["pending","Pending Customer Reviews"],["voice","Pending Voice Reviews"],["approved","Approved Reviews"],["rejected","Rejected Reviews"],["flagged","Flagged"],["submissions","Pending Restaurant Applications"],["changes","Pending Restaurant Changes"],["users","Users"]] as const).map(([v,l]) => (
            <TabsTrigger key={v} value={v} className="min-h-11 px-4 text-base">{l}</TabsTrigger>
          ))}
          <TabsTrigger value="feedback" className="min-h-11 px-4 text-base">{FEEDBACK_COPY[lang].title}</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><Overview /></TabsContent>
        <TabsContent value="restaurants"><RestaurantsAdmin /></TabsContent>
        <TabsContent value="pending"><ReviewsAdmin filter="pending" kind="written" /></TabsContent>
        <TabsContent value="voice"><ReviewsAdmin filter="pending" kind="voice" /></TabsContent>
        <TabsContent value="approved"><ReviewsAdmin filter="approved" /></TabsContent>
        <TabsContent value="rejected"><ReviewsAdmin filter="rejected" /></TabsContent>
        <TabsContent value="flagged"><ReviewsAdmin filter="flagged" /></TabsContent>
        <TabsContent value="submissions"><SubmissionsAdmin changes={false} /></TabsContent>
        <TabsContent value="changes"><SubmissionsAdmin changes /></TabsContent>
        <TabsContent value="users"><UsersAdmin /></TabsContent>
        <TabsContent value="feedback"><FeedbackAdmin /></TabsContent>
      </Tabs>
    </div>
  );
}

function RestaurantsAdmin() {
  const { data = [] } = useQuery(restaurantsQuery);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<RestaurantFormState>(emptyRestaurantForm);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const open = async (r?: RestaurantWithStats) => {
    setPhotoFile(null);
    setPhotoPreview("");
    setStatus("");
    if (r) {
      setForm(restaurantForm(r));
      setEditing(r.id);
      if (r.photo_path) {
        const { data, error } = await supabase.storage.from("restaurant-photos").createSignedUrl(r.photo_path, 3600);
        if (!error) setPhotoPreview(data.signedUrl);
      }
    } else {
      setForm({ ...emptyRestaurantForm });
      setEditing("new");
    }
  };

  const choosePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Choose an image smaller than 5 MB.");
      return;
    }
    setPhotoFile(file);
    setStatus(`Selected ${file.name}. Save the restaurant to upload it.`);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    setStatus("");
    try {
      let id = editing;
      const payload = restaurantPayload(form);
      if (editing === "new") {
        const { data, error } = await supabase.from("restaurants").insert(payload).select("id").single();
        if (error) throw error;
        id = data.id;
        // If photo upload fails, a retry updates this record instead of creating a duplicate.
        setEditing(id);
      } else {
        const { error } = await supabase.from("restaurants").update(payload).eq("id", editing);
        if (error) throw error;
      }
      if (photoFile) {
        const extension = photoFile.type === "image/png" ? "png" : photoFile.type === "image/webp" ? "webp" : "jpg";
        const path = `${id}/${crypto.randomUUID()}.${extension}`;
        const { error } = await supabase.storage.from("restaurant-photos").upload(path, photoFile, { contentType: photoFile.type });
        if (error) throw new Error("Restaurant details saved, but the photo could not be uploaded. Choose the photo and save again.");
        const { error: photoError } = await supabase.from("restaurants").update({ photo_path: path }).eq("id", id);
        if (photoError) throw new Error("Restaurant details saved, but the photo could not be attached. Please try again.");
      }
      toast.success("Restaurant saved");
      setStatus("Restaurant saved. Existing reviews were not changed.");
      setEditing(null);
      setPhotoFile(null);
      setPhotoPreview("");
      qc.invalidateQueries({ queryKey: ["restaurants"] });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save restaurant.";
      setStatus(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (r: RestaurantWithStats) => {
    if (!confirm(`Delete ${r.name} and all its reviews?`)) return;
    const { error } = await supabase.from("restaurants").delete().eq("id", r.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Restaurant deleted");
    qc.invalidateQueries({ queryKey: ["restaurants"] });
  };

  const field = (key: keyof RestaurantFormState, label: string, opts: { textarea?: boolean; type?: string; required?: boolean } = {}) => {
    const id = `f-${key}`;
    const value = form[key] ?? "";
    const set = (v: string) =>
      setForm((f) => ({
        ...f,
        [key]: key === "price_level" ? Number(v) : key === "latitude" || key === "longitude" ? (v === "" ? null : Number(v)) : v,
      }));
    return (
      <div className="space-y-1">
        <label htmlFor={id} className="font-semibold">{label}</label>
        {opts.textarea ? (
          <Textarea id={id} value={String(value)} onChange={(e) => set(e.target.value)} className="border-2" />
        ) : (
          <Input id={id} type={opts.type ?? "text"} step="any" value={String(value)} required={opts.required} onChange={(e) => set(e.target.value)} className="min-h-11 border-2" />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4 pt-4">
      {editing ? (
        <form onSubmit={save} className="space-y-4 rounded-xl border-2 border-primary p-5">
          <p className="rounded-lg bg-muted p-3">To replace a sample restaurant, choose Edit and enter the real details. Saving keeps its reviews; use the review tabs to edit their text and ratings. The overall rating updates automatically from approved reviews.</p>
          <h2 className="text-xl font-bold">{editing === "new" ? "Add restaurant" : "Edit restaurant"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("name", "Name", { required: true })}
            {field("cuisine", "Cuisine", { required: true })}
            {field("address", "Address")}
            {field("city", "City")}
            {field("phone", "Phone")}
            {field("hours", "Opening hours")}
            {field("price_level", "Price level (1 cheap – 4 very expensive)", { type: "number" })}
            <div />
            {field("latitude", "Latitude", { type: "number" })}
            {field("longitude", "Longitude", { type: "number" })}
          </div>
          {field("food_categories", "Food categories")}
          {field("drinks", "Drinks")}
          {field("desserts", "Desserts")}
          {field("description", "Description", { textarea: true })}
          {field("accessibility_notes", "Accessibility notes", { textarea: true })}
          <section aria-labelledby="restaurant-photo" className="space-y-3 rounded-lg border-2 p-4">
            <h3 id="restaurant-photo" className="font-semibold">Restaurant photo (Admin Panel only)</h3>
            <p className="text-sm text-muted-foreground">Upload a JPEG, PNG or WebP up to 5 MB. It will not change the public website or Android app.</p>
            {photoPreview && <img src={photoPreview} alt={`${form.name || "Restaurant"} photo`} width={640} height={360} loading="lazy" className="max-h-64 w-full rounded-lg object-cover" />}
            {form.photo_path && !photoPreview && <p role="status">A photo is attached. Open this restaurant again to refresh its preview.</p>}
            <div className="space-y-1">
              <label htmlFor="restaurant-photo-file" className="font-semibold">Choose a replacement photo</label>
              <Input id="restaurant-photo-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} className="min-h-11 border-2" />
            </div>
            {photoFile && <p role="status">Selected: {photoFile.name}. Save to upload it.</p>}
          </section>
          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <Button onClick={() => void open()}><Plus aria-hidden="true" /> Add restaurant</Button>
      )}
      <p role="status" className="pt-2">{status}</p>
      <ul className="divide-y-2 rounded-xl border-2">
        {data.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="flex-1">
              <p className="font-bold">{r.name}</p>
              <p className="text-muted-foreground">{r.cuisine} · {r.city} · {r.reviewCount} reviews{r.photo_path ? " · Photo attached" : ""}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => void open(r)}><Pencil aria-hidden="true" /> Edit<span className="sr-only"> {r.name}</span></Button>
            <Button variant="destructive" size="sm" onClick={() => remove(r)}><Trash2 aria-hidden="true" /> Delete<span className="sr-only"> {r.name}</span></Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SubmissionsAdmin({ changes }: { changes: boolean }) {
  const qc = useQueryClient();
  const speaker = useSpeaker();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: "", address: "", contact_email: "", cuisine: "", food_categories: "", drinks: "", desserts: "" });
  const [status, setStatus] = useState("");
  const { data = [], isLoading, error: loadError } = useQuery({
    queryKey: ["submissions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("restaurant_submissions").select("*").eq("status", "pending").order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["submissions"] }); qc.invalidateQueries({ queryKey: ["submissions-count"] }); qc.invalidateQueries({ queryKey: ["restaurants"] }); };

  const decide = async (s: (typeof data)[number], approve: boolean) => {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try {
      const { error } = await supabase.rpc("decide_restaurant_submission", { submission_id: s.id, approve });
      if (error) throw error;
      const message = approve ? `${s.name} approved and now public` : `${s.name} rejected`;
      setStatus(message); toast.success(message); refresh();
    } catch { setStatus("Could not process this application. Please refresh and try again."); }
    finally { lock.current = false; setBusy(false); }
  };
  const remove = async (s: (typeof data)[number]) => {
    if (lock.current || !confirm(`Delete application for ${s.name}?`)) return;
    lock.current = true; setBusy(true);
    const { error } = await supabase.from("restaurant_submissions").delete().eq("id", s.id);
    setStatus(error ? "Could not delete application." : "Application deleted.");
    refresh(); lock.current = false; setBusy(false);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || lock.current) return;
    lock.current = true; setBusy(true);
    const { error } = await supabase.from("restaurant_submissions").update(draft).eq("id", editing).eq("status", "pending");
    setStatus(error ? "Could not save application." : "Application saved, still Pending Approval.");
    if (!error) { setEditing(null); refresh(); }
    lock.current = false; setBusy(false);
  };
  const visible = data.filter((s) => changes ? s.restaurant_id !== null : s.restaurant_id === null);

  if (isLoading) return <p role="status" className="pt-4">Loading submissions…</p>;
  if (loadError) return <p role="alert">Could not load applications.</p>;
  return (
    <div>
    <p role="status" className="pt-4">{status}</p>
    {editing && <form onSubmit={save} className="space-y-3 py-4">
      <h2 className="text-xl font-bold">Edit pending application</h2>
      {Object.entries(draft).map(([key, value]) => <div key={key}><label htmlFor={`application-${key}`} className="font-semibold">{key.replaceAll("_", " ")}</label><Input id={`application-${key}`} value={value} required={["name", "address", "cuisine", "contact_email", "food_categories"].includes(key)} type={key === "contact_email" ? "email" : "text"} onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))} /></div>)}
      <Button disabled={busy} type="submit">Save changes</Button> <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
    </form>}
    {!visible.length && <p className="pt-4">No pending {changes ? "restaurant changes" : "restaurant applications"}.</p>}
    <ul className="mt-4 divide-y-2 rounded-xl border-2">
      {visible.map((s) => (
        <li key={s.id} className="space-y-2 p-4">
          <p className="text-lg font-bold">{s.name} <span className="font-normal text-muted-foreground">— {s.cuisine}</span></p>
          <dl className="grid gap-x-3 sm:grid-cols-[8rem_1fr]">
            <dt className="font-semibold">Address</dt><dd>{s.address}</dd>
            <dt className="font-semibold">Email</dt><dd>{s.contact_email}</dd>
            <dt className="font-semibold">Food</dt><dd>{s.food_categories}</dd>
            <dt className="font-semibold">Drinks</dt><dd>{s.drinks || "—"}</dd>
            <dt className="font-semibold">Desserts</dt><dd>{s.desserts || "—"}</dd>
          </dl>
          <p className="font-semibold">Pending Approval</p>
          <div className="flex flex-wrap gap-3">
            <Button disabled={busy} onClick={() => decide(s, true)}>Approve<span className="sr-only"> {s.name}</span></Button>
            <Button disabled={busy} variant="destructive" onClick={() => decide(s, false)}>Reject<span className="sr-only"> {s.name}</span></Button>
            <Button disabled={busy} variant="outline" onClick={() => { setEditing(s.id); setDraft({ name: s.name, address: s.address, contact_email: s.contact_email, cuisine: s.cuisine, food_categories: s.food_categories, drinks: s.drinks, desserts: s.desserts }); }}>Edit<span className="sr-only"> {s.name}</span></Button>
            <Button disabled={busy} variant="outline" onClick={() => void remove(s)}>Delete<span className="sr-only"> application for {s.name}</span></Button>
            <Button variant="outline" onClick={() => void speaker.speak(`${s.name}. ${s.cuisine}. ${s.address}. Food: ${s.food_categories}. Drinks: ${s.drinks}. Desserts: ${s.desserts}. Pending Approval.`)}><Volume2 aria-hidden="true" /> Listen<span className="sr-only"> to application for {s.name}</span></Button>
          </div>
        </li>
      ))}
    </ul>
    </div>
  );
}

const allReviewsQuery = {
  queryKey: ["admin-reviews"],
  queryFn: async () => {
    const { data, error } = await supabase.from("reviews").select("*, restaurants(name)").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
};

/** Reviews that visitors reported; only administrators can read these. */
const reportsQuery = {
  queryKey: ["review-reports"],
  queryFn: async () => {
    const { data, error } = await supabase.from("review_reports").select("id, review_id, reason, created_at").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
};

const FLAG_LABEL: Record<string, string> = {
  profanity: "Profanity", offensive: "Offensive language", hate_speech: "Hate speech",
  threat: "Threat", spam: "Spam", personal_info: "Personal information",
};

function Overview() {
  const { data: reviews = [] } = useQuery(allReviewsQuery);
  const { data: restaurants = [] } = useQuery(restaurantsQuery);
  const { data: reports = [] } = useQuery(reportsQuery);
  const { data: subs = 0 } = useQuery({
    queryKey: ["submissions-count"],
    queryFn: async () => (await supabase.from("restaurant_submissions").select("id", { count: "exact", head: true }).eq("status", "pending")).count ?? 0,
  });
  const n = (f: (r: (typeof reviews)[number]) => boolean) => reviews.filter(f).length;
  const stats: [string, number][] = [
    ["Restaurants", restaurants.length],
    ["Pending reviews", n((r) => r.status === "pending")],
    ["Flagged pending reviews", n((r) => r.status === "pending" && r.flags.length > 0)],
    ["Reviews reported by visitors", n((r) => r.status !== "rejected" && reports.some((x) => x.review_id === r.id))],
    ["Approved reviews", n((r) => r.status === "approved")],
    ["Rejected reviews", n((r) => r.status === "rejected")],
    ["Restaurant applications", subs],
  ];
  return (
    <dl className="mt-4 grid gap-3 sm:grid-cols-3">
      {stats.map(([l, v]) => (
        <div key={l} className="rounded-xl border-2 p-4"><dt className="font-semibold">{l}</dt><dd className="text-3xl font-bold">{v}</dd></div>
      ))}
    </dl>
  );
}

function ReviewsAdmin({ filter, kind }: { filter: "pending" | "approved" | "rejected" | "flagged"; kind?: "written" | "voice" }) {
  const { data = [], isLoading, error: loadError } = useQuery(allReviewsQuery);
  const { data: reports = [] } = useQuery(reportsQuery);
  const qc = useQueryClient();
  const speaker = useSpeaker();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ body: "", author_name: "", rating: 5 });
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const reviews = data.filter((r) => (!kind || r.review_kind === kind) && (filter === "flagged" ? (r.flags.length > 0 || reports.some((x) => x.review_id === r.id)) && r.status !== "rejected" : r.status === filter));

  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-reviews"] }); qc.invalidateQueries({ queryKey: ["restaurants"] }); };
  const setStatus = async (id: string, status: "approved" | "rejected") => {
    if (busy) return;
    setBusy(true);
    const { error } = await supabase.from("reviews").update({ status }).eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(status === "approved" ? "Review approved and now public" : "Review rejected");
    setStatusMessage(status === "approved" ? "Review approved and now public" : "Review rejected");
    refresh();
  };
  const dismissReports = async (id: string) => {
    const { error } = await supabase.from("review_reports").delete().eq("review_id", id);
    setStatusMessage(error ? "Could not dismiss the reports." : "Reports dismissed. The review stays as it is.");
    qc.invalidateQueries({ queryKey: ["review-reports"] });
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this review permanently?")) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Review deleted");
    refresh();
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!editing || busy) return;
    setBusy(true);
    const { error } = await supabase.from("reviews").update(draft).eq("id", editing);
    setBusy(false);
    setStatusMessage(error ? "Could not save review." : "Review saved.");
    if (!error) { setEditing(null); refresh(); }
  };

  if (isLoading) return <p role="status" className="pt-4">Loading reviews…</p>;
  if (loadError) return <p role="alert">Could not load reviews.</p>;
  return (
    <div>
    <p role="status" className="pt-4">{statusMessage}</p>
    {editing && <form onSubmit={save} className="space-y-3 py-4">
      <label htmlFor="admin-review-name">Reviewer name</label><Input id="admin-review-name" required maxLength={60} value={draft.author_name} onChange={(e) => setDraft((d) => ({ ...d, author_name: e.target.value }))} />
      <label htmlFor="admin-review-body">Review text</label><Textarea id="admin-review-body" required maxLength={2000} value={draft.body} onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))} />
      <label htmlFor="admin-review-rating">Rating (1 to 5)</label><Input id="admin-review-rating" type="number" required min={1} max={5} value={draft.rating} onChange={(e) => setDraft((d) => ({ ...d, rating: Number(e.target.value) }))} />
      <Button type="submit" disabled={busy}>Save review</Button> <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
    </form>}
    {!reviews.length && <p className="pt-4">No reviews here.</p>}
    <ul className="mt-4 divide-y-2 rounded-xl border-2">
      {reviews.map((v) => (
        <li key={v.id} className="space-y-2 p-4">
          <p className="font-bold">{v.restaurants?.name} — {v.rating} stars by {v.author_name}</p>
          {v.flags.length > 0 && (
            <p className="font-semibold text-destructive">⚠ Flagged: {v.flags.map((f) => FLAG_LABEL[f] ?? f).join(", ")}</p>
          )}
          {reports.some((x) => x.review_id === v.id) && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-semibold text-destructive">⚠ Reported by visitors: {reports.filter((x) => x.review_id === v.id).map((x) => storeCopy("en").reasons[x.reason as ReportReason]).join(", ")}</p>
              <Button variant="outline" size="sm" className="min-h-11" onClick={() => void dismissReports(v.id)}>Dismiss reports<span className="sr-only"> for review by {v.author_name}</span></Button>
            </div>
          )}
          <p>{v.body}</p>
          <p className="text-sm text-muted-foreground">{new Date(v.created_at).toLocaleDateString("en-AU")} · {v.review_kind === "voice" ? "Voice review" : "Written review"} · Code {v.status_code} · Status: {v.status === "pending" ? "Pending Approval" : v.status}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="min-h-11" onClick={() => speaker.speak(`${v.author_name} gave ${v.rating} stars and said: ${v.body}`)}><Volume2 aria-hidden="true" /> Listen<span className="sr-only"> to review by {v.author_name}</span></Button>
            {v.status !== "approved" && <Button disabled={busy} size="sm" className="min-h-11" onClick={() => setStatus(v.id, "approved")}>Approve<span className="sr-only"> review by {v.author_name}</span></Button>}
            {v.status !== "rejected" && <Button disabled={busy} variant="outline" size="sm" className="min-h-11 border-2" onClick={() => setStatus(v.id, "rejected")}>Reject<span className="sr-only"> review by {v.author_name}</span></Button>}
            <Button variant="outline" size="sm" className="min-h-11" onClick={() => { setEditing(v.id); setDraft({ body: v.body, rating: v.rating, author_name: v.author_name }); }}><Pencil aria-hidden="true" /> Edit<span className="sr-only"> review by {v.author_name}</span></Button>
            <Button variant="destructive" size="sm" className="min-h-11" onClick={() => remove(v.id)}><Trash2 aria-hidden="true" /> Delete<span className="sr-only"> review by {v.author_name}</span></Button>
          </div>
        </li>
      ))}
    </ul>
    </div>
  );
}

function UsersAdmin() {
  const { data = [], isLoading, error } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_list_users");
      if (error) throw error;
      return data;
    },
  });
  if (isLoading) return <p role="status" className="pt-4">Loading users…</p>;
  if (error) return <p className="pt-4">Could not load users.</p>;
  if (!data.length) return <p className="pt-4">No registered accounts yet. Guests can use EYVOYA without an account.</p>;
  return (
    <ul className="mt-4 divide-y-2 rounded-xl border-2">
      {data.map((u) => (
        <li key={u.id} className="p-4">
          <p className="font-bold">{u.email}{u.is_admin && " (Administrator)"}</p>
          <p className="text-sm text-muted-foreground">Joined {new Date(u.created_at).toLocaleDateString("en-AU")}</p>
        </li>
      ))}
    </ul>
  );
}
