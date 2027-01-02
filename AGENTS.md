<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Project rules
- GPS coordinates are session-only in `current-location.ts` and shared with search/direction links; never infer a user's street address from a nearby restaurant or add geocoding APIs without permission.
- Natural text and free voice search share `parseVoiceQuery`/`matchesTerms`; all meaningful terms must match to preserve cuisine-plus-suburb constraints.
- Voice uses the device's native speech synthesis/recognition first (`src/lib/native-voice.ts`); paid `/api/tts` and `/api/transcribe` are fallbacks only when the user turns "Free voice only" off, keeping default running cost at zero. The AI conversation limit is enforced in the live relay, not the UI.
- Restaurant/review reads use `restaurantsQuery` in `src/lib/restaurants.ts` as the single source; ratings are computed client-side from reviews, so there is no stored rating column to keep in sync.
- Admin rights come only from `public.user_roles` via `has_role`; only emails in the private `admin_allowlist` table get the admin role (via `handle_new_user`); admins log in at /admin-login, separate from owner/reviewer sign-in.
- Accessibility first: every interactive control needs a visible label or sr-only text, min 44px targets, and status changes announced via `role="status"` live regions.
- Live voice conversation runs through `src/lib/live-relay.server.ts` (dispatched from `src/server.ts` at `/api/live`, dev via `live-vite-plugin.ts`); its backend tools read only real database rows so the assistant never invents restaurant facts.
- Review moderation lives in the database (status default pending, `review_flags` trigger, `review_status(code)` RPC); clients must never be trusted to set status.
- Application/change decisions use the admin-checked atomic `decide_restaurant_submission` RPC; public restaurant statistics explicitly filter approved reviews even for signed-in admins. Review source is captured on insertion, never inferred from text.
- App language lives in `src/lib/i18n.ts` (store, `t()`, voice language-request parser, search aliases); device voice/recognition read its tag, and restaurant names, addresses and reviews are never translated.
- `/` is the welcome/voice-search entry with results shown only after user search; `/restaurants/` is explicit browsing under an Outlet-only parent, and Home skips scroll restoration so returning users see its welcome controls without breaking detail links.
- Password recovery uses the public `/reset-password` page and the existing auth subscriber's recovery event; validate the recovery session before updating passwords and never change admin roles during recovery.
- Team facts, localized answers and intent handling share `src/lib/team.ts` across free voice controls, the acknowledgements section and live AI prompts; native TTS switches voice only for exact Turkish name segments without mutating language preferences.
- Free voice questions (reviews, best-rated, desserts, named restaurant) are answered by `answerQuestion` in `src/lib/voice-qa.ts` from loaded approved data only; plain searches fall through to normal search.
- Existing Press controls share `resolveRestaurantVoiceCommand`; secondary controls navigate through `useRestaurantVoiceCommand`, with explicit-command-only handling during review dictation to preserve review text. Voice handoff search parameters retain recognised text and trigger destination read-aloud without database changes.
- Country → city → suburb data lives only in `src/lib/locations.ts`; suburb/city/country are stored inside the restaurant address (no extra columns), so adding places needs no schema change.

- Keep established browser storage identifiers during rebranding; changing them would reset existing language, accessibility and session-only GPS preferences.
- About Us reuses the guide's translated Mission/Vision and the shared language and speaker systems; this keeps content consistent without runtime translation costs.
- Feedback uses validated public server functions and a service-only atomic insert RPC with hashed-IP throttling/idempotency; admin reads/status updates use authenticated RLS, and storage must succeed before any email notification.

- Sitemap visibility is required on every route via staticData.sitemap; the router-derived sitemap lists public pages and paginated anonymous restaurant IDs, excluding private subtrees and auth flows so new routes cannot silently leak into discovery.


- The Android app is a Trusted Web Activity built outside the repository from `docs/android-twa-manifest.json`; it loads the live site, so `public/.well-known/assetlinks.json` must list every signing fingerprint (upload key and Play app-signing key) or the app shows a browser address bar.
- Paid AI conversation takes its access token from the stored session, falling back to `currentSession()` in `src/lib/auth.tsx` (the session the auth subscriber announced); this keeps the header and AI conversation from disagreeing about who is signed in.
- AI conversation needs no account: `liveAccess` in the live relay admits signed-in users and counts guests per hashed address via the service-only `claim_guest_live_session` RPC, failing closed; this caps anonymous spend. `/api/tts` and `/api/transcribe` still require sign-in.
- Top menu: `src/components/SiteHeader.tsx`; state also uses `data-status`/`aria-checked`/`data-state` and switch/checkbox roles, so colour is never the only signal.
- One logo image (`src/assets/eyvoya-surfboard-logo.png.asset.json`) everywhere, only resized, placed directly on the white header; `public/` icons are it padded on white.
- Colours: palette tokens in `src/styles.css` only; white on primary is under 4.5:1, so bold large text only, else `text-foreground`.
- My Places: device storage is the working copy; root `syncPlaces` merges into the account, never deleting.
- "What Can I Eat Today?" (`src/lib/eat-today.ts`) uses `restaurantsQuery` only and Home's speaker, one microphone at a time; its `FOODS` table matches a restaurant's own food fields, never its address, and never falls back to unrelated places.
- Ten-language voice rules: `src/lib/AGENTS.md`.
- iOS (Capacitor) build rules: `scripts/AGENTS.md`.
