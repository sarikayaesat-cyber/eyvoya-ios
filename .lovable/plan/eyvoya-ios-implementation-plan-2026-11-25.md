# EYVOYA iOS Implementation Plan

## Goal and approval boundary

Package the existing EYVOYA experience as a Capacitor iOS app without replacing React, Vite, or TanStack Start and without breaking the website.

This is a proposal only. Preparing this plan does not install packages, change application files, generate an iOS project, modify the database, publish, or change visibility. Implementation starts only after approval. Publishing, Apple account configuration, and App Store submission require separate authorization.

## Scope of the first implementation

Implement section 1 only: isolated iOS build preparation, compatible Capacitor core packages, configuration, and non-destructive validation. Preserve authentication, database permissions, server security, and the current web build/publishing setup without changing their behavior.

Sections 2–6 describe remaining work, not changes authorized in the first phase. In particular, native speech, login callbacks, server/CORS changes, provider configuration, account deletion, native compilation/signing, and App Store submission are deferred.

The first-phase report will list exact files changed, installed package versions, checks actually completed, and remaining blockers. A static shell is not a fully functional or signed iOS app. Development is currently on Windows; final iOS compilation/signing needs a Mac with Xcode or a separately authorized Apple cloud build environment.

## Preserve throughout

- Existing EYVOYA branding, layout, logo, language choices, and accessibility controls.
- Home welcome and the existing single Press to Speak search control; no additional search microphone.
- Real restaurant data, approved-only public reviews, pending submissions, favourites, directions, and owner-only admin access.
- Device speech first and Free voice only on by default. Do not introduce paid voice, restaurant APIs, or geocoding services. Keep optional credit-based AI separate, including its existing server-enforced time limit.
- Existing website build, URLs, account data, moderation rules, storage identifiers, and database permissions.

## 1. Establish a separate mobile build

1. Add Capacitor core, CLI, and iOS packages with matching major versions.
2. Add `capacitor.config.ts`, with EYVOYA as the app name and an isolated web-assets folder.
3. Add an iOS-specific Vite configuration and separate mobile build/sync commands. Keep the existing web commands and configuration behavior unchanged; reuse the current plugin setup rather than registering duplicate plugins.
4. Enable TanStack Start SPA mode only for the iOS build. Produce a generated `index.html` shell with local scripts and styles, keeping TanStack Router and its existing route structure.
5. Target `dist-ios/client/` for the mobile assets. Verify the actual output before setting the final Capacitor `webDir`.
6. Keep server code out of the packaged assets. A temporary server build may still be needed to prerender the shell; that does not mean deploying or embedding a server in the app.

**Acceptance:** Verify the generated shell and local assets, Home startup, and basic client-side navigation where the validation environment supports it. Check that the normal web build retains its server rendering, public metadata, and sitemap behavior. Do not claim native voice, callback login, feedback, or live AI works before the deferred integration and iPhone tests.

## 2. Deferred: connect the app to existing online services

- Keep real database operations under current permissions and secret-backed operations online.
- Add explicit HTTPS/WSS addresses for native API and live-voice connections; relative URLs currently point at the local app origin.
- Preserve TanStack server-function serialization and bearer authentication using supported transport. Check client/server revision compatibility; do not hand-build JSON RPC requests.
- Add narrowly scoped CORS/preflight and compatible CSRF handling without disabling protection or trusting Origin as identity.
- Validate real review/status, feedback, and authorized/unauthorized admin flows. Any server deployment requires separate approval; do not assume the published site contains current project changes.

## 3. Deferred: make the current voice controls reliable on iOS

- Retain browser speech on web; select a compatible maintained native recognition plugin or small iOS Speech bridge.
- Reuse the existing microphone, prompts, summaries, confirmation, language selection, and repeat controls.
- Test WKWebView synthesis before adding native synthesis. Coordinate review recording/playback with recognition; current code skips parallel recording on iOS.
- Preserve free mode, typing, spoken permission errors, and safe audio cancellation/background handling.
- Verify English/Turkish search, truthful no-match responses, dictation/editing/playback, and submission on a real iPhone. Check other installed language voices without promising universal offline recognition.

## 4. Deferred: adapt sign-in, location, and external links

- Add supported HTTPS callbacks and app-return links for confirmation, Google sign-in, and password recovery; native `window.location.origin` is unsuitable.
- Preserve ordinary email/password accounts and signup-free owner-only admin access; never grant roles during recovery.
- Verify session-only foreground GPS, denied permissions, Maps handoff/return, and complete login/logout/reset flows.
- Keep storage identifiers and signed-in favourites sync. Safari guest favourites/preferences do not automatically transfer to the installed app.

## 5. Deferred: generate and configure the Apple project

- Confirm bundle identifier/signing team before generating `ios/`; do not provision an Apple account.
- Configure required microphone/speech/location explanations, privacy manifests, entitlements, and original-logo icons/launch assets. Avoid broad permissions.
- Bundle the current font for mobile and verify safe areas, large text, keyboards, orientation, touch targets, and VoiceOver.
- Prefer Swift Package Manager; use CocoaPods only when plugins require it.
- Current Capacitor 8 guidance: macOS, Xcode 26+, Command Line Tools, iOS 15+. Final compilation/signing requires a Mac or separately approved Apple cloud environment. Distribution requires Apple developer enrollment; do not purchase services in this phase.

## 6. Deferred: App Store readiness — separate approval gate

- Assess equivalent-login requirements if Google sign-in remains; Apple provider setup requires separate authorization.
- An acceptable account-deletion flow is needed beyond the current email-only process. Obtain separate approval for deletion/retention behavior.
- Prepare accurate privacy disclosures and check Apple's minimum-functionality expectations. Packaging does not guarantee acceptance.
- No publishing, provider changes, account deletion, or App Store submission is authorized in the initial phase.

## 7. Verification and handover

**First phase:**
- Check the separate build configuration, selected package compatibility, and generated mobile output using the available validation workflow. Report any dedicated mobile build that could not be executed as unverified, not passed.
- Run focused configuration tests and relevant existing regression tests; check the existing web build results without publishing.
- Confirm that first-phase changes do not alter application presentation, authentication, database policies, server security, or publishing/visibility settings.
- Report exact changed files, package versions, build/check results, and the deferred tasks above. Supply Windows preparation instructions and identify the Mac/Xcode handoff; do not purchase or connect a cloud build service.

**After separately approved integration work:**
- Test native connections/auth, voice selection, deep links, and permissions; rerun relevant web regressions and compare mobile/desktop behavior.
- On a real iPhone, verify VoiceOver, large text, languages, GPS/Maps, dictation/playback, and real guest/authenticated submissions that read back through the UI. Simulator layout checks do not verify microphones.
- Deliver native source and Mac instructions with explicit passed/unverified checks and device/account/deployment blockers. Never package secrets, server runtime, or private prerendered data.

## Expected files and packages

**Core:** `@capacitor/core`, `@capacitor/ios`; `@capacitor/cli` as a development dependency.

**Deferred feature support:** `@capacitor/app`, `@capacitor/browser`, `@capacitor/geolocation`, compatible speech/recording support, and optional `@capacitor/assets`. Do not install these in the first phase. Native synthesis is conditional on device findings.

**First-phase new files:** `capacitor.config.ts`, separate iOS build configuration, and focused configuration tests. The mobile asset directory is generated output, not committed source. Native `ios/` generation and platform/connection/voice adapters are deferred.

**First-phase edits:** `package.json` and the package lockfile, plus planning/architecture documentation where necessary. Keep `vite.config.ts` behavior intact and do not change existing voice, authentication, server middleware, database clients, database policies, or generated route trees. Record implemented architectural decisions in `AGENTS.md` when implementation occurs. Existing runtime files may require targeted changes only during separately approved integration work.

## Stop conditions

Pause initial implementation until this narrowed plan is approved. During later integration, pause the affected step if a compatible native voice dependency, bundle/signing identity, Mac/device access, provider credential, account-deletion approval, or server deployment approval is missing. Other independently verifiable work may proceed within its approved scope, but no publishing, visibility change, Apple submission, new paid service, or destructive database change is authorized by this plan.