# Roadmap

## EYVOYA public launch film (replaces the café film)
- [x] Storyboard, sample look frame, script, real app-screen check and pricing (about 25 credits in Full HD, 42 in 4K)
- [x] Owner approved Full HD production, about 25 credits
- [x] Generate, edit and inspect the 30-second 1080 × 1920 vertical film; H.264, 30 fps, no detected black frames or freezes; captions saved. Generated brand pronunciation needs owner listening review before posting.
- [x] Incorporate owner's uploaded eyvoya.com screenshot into accurate phone scenes (not a Google Play listing); installation illustrative, restaurant/sample location clearly labelled
- [x] Teach Press to Speak the film's exact sentence; real nearby answer captured in browser and all 282 tests pass

## Top menu redesign
- [x] Compact row with About EYVOYA and Accessibility dropdowns, Menu button with collapsible sections on phones and tablets; every link, dropdown and voice setting checked in the browser on desktop, tablet and phone sizes
- [x] Owner confirmed: leave FAQ out of the menu (no FAQ page exists)

## Press to Speak assistant
- [x] Red while listening, stops by itself when the speaker finishes or says nothing, Cancel, Stop speaking, New search, listening/processing/speaking states
- [x] One-word requests, brands, mishearings and food-service words in all ten languages; not-listed places lead to an offer of similar listed places; 279 tests pass; browser run with a simulated microphone passed on desktop and phone sizes, all ten languages, with no paid request made
- [ ] Verify on a real phone: how quickly listening ends after speech, and whether the microphone may reopen by itself on iPhone (sandbox has no microphone)

## My Location and ten-language voice
- [x] My Location section with Find Nearby Restaurants and Find a Restaurant, shared restaurant cards, location choice moved out of What Can I Eat Today
- [x] All voice features understand and answer in all ten languages; 238 tests pass; browser run with a simulated microphone and voice passed for each language on desktop and phone sizes
- [ ] Verify real microphones and device voices in each language on a phone (sandbox has neither); native-speaker review of the eight new translations
- [ ] Photos and websites on public cards (private Admin photo storage now exists; public display still needs the owner's decision)

## What Can I Eat Today?
- [x] Magenta home section with active-state button, spoken prompt, listening/processing/responding states, Pause/Stop, GPS or chosen area, ranked real recommendations with directions; 179 tests pass; typed, area and GPS flows checked on desktop and phone sizes
- [ ] Verify the spoken prompt and microphone on a real phone (sandbox has no voice or microphone)

## Home layout and colours
- [x] My Places directly under Press to Speak, Try Saying section immediately below the Press to Speak button (moved from under Start Conversation at the owner's request), a distinct colour per area; order checked on desktop, tablet and phone sizes
- [x] Owner confirmed: Reply Volume/Voice are the top Sound feedback and Free voice only buttons; Options are the three welcome buttons, each now its own colour
- [x] Owner confirmed: Your Restaurants are the Browse Restaurants (navy) and Add Your Restaurant (teal) buttons under the logo

## My Places
- [x] Home section with My Favourites, I Want to Go and Recently Visited (last 5), heart and I-want-to-go buttons on every listing and detail page, spoken feedback and voice commands; 173 tests pass; guest flow checked on desktop and phone sizes
- [ ] Verify signed-in saving across two devices and voice commands on a real phone (needs a real account and microphone)

## December update list
- [x] Coloured top menu boxes, coloured Language / Free voice only / Sound feedback with selected states, How It Works in the top menu
- [x] Start Conversation open to visitors without an account, guest limit per visitor per day enforced on the server
- [x] Owner confirmed: colour the existing Language, Free voice only and Sound feedback buttons; keep their names and behaviour
- [ ] Verify guest AI audio on a real phone (sandbox cannot carry live voice)

## Signed-in AI conversation
- [x] Clear stale sign-in warnings after login, show connecting immediately, and explain microphone permission failures without changing server authorization
- [x] Verify signed-in startup and permission handling: 167 tests pass; signed-in browser shows permission guidance with no sign-in warning or runtime errors
- [ ] Verify live AI audio on a real device (sandbox microphone granted, but WebRTC media connection timed out)

## iOS preparation
- [x] Prepare an initial-phase Capacitor plan: isolated mobile build and core configuration, unchanged web/auth/database/security, Windows-compatible preparation, and an explicit deferred-work report
- [x] Add Section 1 setup only: Capacitor core/cli/ios 8.6.2, isolated SPA configuration, guarded output/sync checks, and 14 focused tests; runtime/security/web configuration unchanged, no native project generated
- [x] Record exact changed files, versions, and checks: 161 tests pass, configuration resolves, automated web build OK, real web search/detail pass desktop/mobile; report in docs/ios-setup.md
- [x] Verify dedicated build:ios output and Apple project generation in a temporary copy (29 Dec 2026): both pass; results in docs/ios-setup.md
- [x] iPhone/iPad layout check of ten pages and Home in ten languages; fix over-wide buttons, input zoom and the language mismatch while loading
- [x] Owner chose to package the existing EYVOYA; Apple Developer Program membership active since 29 Dec 2026
- [x] Apple project, permissions in ten languages, icon, opening screen, Apple speech recognition, location, online connections, browser sign-in return, AI permission, review reporting and hiding, account deletion; 296 tests pass
- [x] Account deletion tested only on a temporary test visitor (agent-test at example.com); account and its three test records gone, all real accounts and reviews unchanged
- [ ] Compile check on an online Mac (needs the owner's GitHub and Codemagic accounts)
- [x] Published the prepared update to eyvoya.com (owner approved 29 Dec 2026); live pages, Android link file and iPhone connections checked, records unchanged
- [x] Owner's App Store Connect record exists (shows "You must choose a build", 29 Dec 2026); owner to confirm it uses com.eyvoya.app
- [x] Rehearsed the online Mac build from a clean copy, tracked files and public packages only: app files, Apple project copy and 299 tests pass; no code changed
- [ ] First signed build uploaded: waits for the owner to connect GitHub, add the Apple key and signing files in Codemagic, then run "EYVOYA iPhone - send to TestFlight"
- [x] TestFlight readiness check (29 Dec 2026): Bundle ID and signing setup consistent, guest AI conversation works without an account, website pages identical to the live site, reading position, iPad directions buttons and small links fixed in the iPhone app first; 299 tests pass
- [x] Same screen reader, directions-button, star-rating and link-size fixes prepared for the website and Android app (owner approved preparing them 29 Dec 2026)
- [ ] Publish those website fixes: waits for the owner's approval after seeing them in the preview
- [ ] TestFlight and real iPhone/iPad checks (needs the Apple key in Codemagic and devices)
- [x] iPhone sign-in: owner chose email/password only; no social-provider button or Apple sign-in key in the iPhone app, website and Android unchanged
- [ ] App Store screenshots from the finished app; the owner will replace the five sample restaurant details through the Admin Panel before review

## Admin restaurant replacement
- [x] Keep all five sample restaurants and their reviews unchanged; Admin Edit now saves only real restaurant columns, preserves reviews, and supports a private photo upload and preview
- [x] Verify 298 tests plus no-save and intercepted-save browser checks; calculated ratings are not sent as restaurant fields and the public restaurant page is unchanged
- [ ] Owner replaces the five sample restaurant details through the Admin Panel before App Store review; no sample records are to be deleted

## Contact & Feedback
- [x] Add translated Contact & Feedback inside the existing menu, clickable contact details and an accessible submission form; Instagram assumed for the unspecified social platform
- [x] Securely store feedback and add admin category/date/message/status tracking; visitor submission, administrator update/refresh and access restriction checks pass; test entry removed; 116 tests pass
- [x] Enable owner email notifications (requires a verified sender domain; none configured)
- [x] Verify physical-device audio and TalkBack/VoiceOver (requires physical devices)

## About Us
- [x] Add About Us within the existing Language control, with a dedicated translated Mission/Vision page and existing audio controls
- [x] Verify menu navigation, language persistence, simulated native audio controls and desktop/mobile layout; no paid calls
- [x] Verify actual audio and TalkBack/VoiceOver on physical phones (requires physical devices)

## Real Turkish restaurants
- [x] Verify real restaurant names and addresses for the five existing Turkey cities/districts from official sites
- [x] Add five verified listings without duplicating or modifying existing records; Turkish city/district filtering and real detail pages pass desktop/mobile checks; 112 regression tests pass

- [x] Integrate shared free restaurant search into existing Press controls, direct named access and complete listing
- [x] Verify recognised text, search/review/directions preservation and desktop/mobile simulated voice flows; 78 regression tests pass and no paid requests
- [x] Verify this Press update with real Android/iPhone microphones and TalkBack/VoiceOver (requires physical devices)

- [x] Add secure pending restaurant-change workflow and atomic application approval
- [x] Separate pending text/voice reviews, exact accessible confirmations, EYVOYA branding
- [x] Test guest submissions, owner approvals/rejections, unpublished restaurant changes, duplicate decision denial, public visibility and mobile layout; 62 regression tests pass; temporary records removed
- [x] Verify automatic confirmation audio with real microphones and TalkBack/VoiceOver (requires physical devices); existing historic reviews have no reliable voice-source metadata and remain in written review queues

- [x] Add Our Team & Special Thanks section and shared ten-language team answers to main, review, directions and smart AI assistants
- [x] Test multilingual team intents and Turkish-name voice routing (43 tests); simulated home/review/directions speech, Turkish answers and desktop/mobile team rendering pass without paid calls
- [x] Verify Turkish pronunciation on real devices and team answers during live AI audio (requires device voices/microphone and a credit-using live session)

- [x] Add admin Forgot Password and public verified-session reset flow; 9 tests and desktop/mobile entry + invalid-link checks pass
- [x] Verify recovery email arrival and completed reset using an owner's emailed link (requires mailbox access; do not change the owner's password during automated checks)

- [x] Keep Home as the initial welcome page; explicit restaurant browsing, refresh/return at top, 16 tests and desktop/phone-size search/GPS/detail flows pass; hosted demo requires Lovable login and real devices remain unverified

- [x] Repair natural free voice search and recognition lifecycle; add green press-to-talk control
- [x] Share GPS location with nearby search and directions; address/suburb lookup unavailable under no-external-API rule
- [x] Verify search rules, GPS success/denial unit tests, and desktop/mobile browser flows (25 tests pass; no paid requests)

- [x] Plan approved: Perth listings, Add Your Restaurant, admin approval
- [x] DB: restaurant food/drinks/desserts columns + pending submissions table
- [x] Add Your Restaurant form + tests
- [x] Home/detail/admin UI updates; voice includes food/drinks/desserts; listen-to-reviews buttons
- [x] Visitor submission test passed; pending item hidden publicly
- [x] Verify admin Submissions tab (approve/reject) signed in
- [x] Remove "PW Test Cafe" test submission
- [x] Save Perth/user requirements to memory
- [x] Reply: analysis, database & cost explanation, step-by-step plan (from uploaded doc)
- [x] Admin Login page, owner-only admin access
- [x] Get Directions (walking/driving, Google Maps links, read address aloud)
- [x] Live voice assistant (GPT Live) with real restaurant/review tools and confirmed voice review submission
- [x] Reviews pending until approved, auto-flagging, review codes + status check, recording playback, Pause/Resume
- [x] Admin: esat_sarikaya@hotmail.com allowlisted; Overview/Restaurants/Pending/Approved/Rejected/Flagged/Applications/Users
- [x] Footer "Developed by Esat Sarikaya"
- [x] Real-phone test of live conversation (sandbox browser can't open the voice network link)

- [x] Low-cost voice: native TTS/STT, Free voice only ON by default, typing fallback, server-enforced 5-min AI call limit with 30s spoken warning (awaiting plan approval)
- [x] Real Android TalkBack / iPhone VoiceOver testing (needs the owner on real devices)

- [x] Country/city/suburb selection (Australia, Turkey) for search and owner submissions

## EYVOYA rebranding
- [x] Replace app, multilingual speech, metadata and documentation branding; ten versioned PDF exports preserve all 27 original pages
- [x] Update logo and installation icons while preserving the existing visual identity
- [x] Audit database branding: no old-brand rows or public functions; no data changes; no custom email domain/templates present, default managed email copy not directly verifiable
- [x] Verify 106 regression tests, desktop and mobile-sized real listing/detail/guide flows, manifest/icons and all ten languages of native speech dispatch; no paid requests
- [x] Preserve six legacy browser storage keys and historical guide exports for settings and archive compatibility; current application text uses the new brand
- [x] Verify real Android/iPhone audio, installation and live AI (requires physical devices and a credit-using session)

## Privacy Policy page
- [x] Add public /privacy page with the owner-supplied policy, contact email esat_sarikaya@hotmail.com, footer link in all ten languages, and Listen/Pause/Resume/Replay/Stop reading controls
- [x] Verify public access, 12 numbered sections, desktop and phone layout, Arabic-mode readability and no page errors; 129 tests pass
- [x] Publish so the live site serves the new page and its metadata (waiting on owner confirmation)
- [x] One-button voice search: spoken cues + named business card
- [x] Remove duplicate Esat restorant entry
