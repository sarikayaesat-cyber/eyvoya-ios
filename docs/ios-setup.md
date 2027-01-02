# EYVOYA for iPhone and iPad

One project, three outputs: the website, the Android app (loads the live website) and this iPhone/iPad app (the same screens packaged with Capacitor). `IS_IOS_APP` in `src/lib/ios-app.ts` is false everywhere except in `bun run build:ios`.

## Status — 29 December 2026

Done and checked in a browser at iPhone and iPad sizes, with the packaged app talking to a production build of the website:

- Apple project in `ios/`: icon, opening screen, permission wording in ten languages, privacy manifest, return link, iOS 16.4 or later (the styles need it), iPhone and iPad.
- Voice through Apple's speech recognition (`src/lib/ios-speech.ts`), one location question, notch and home-bar spacing.
- Feedback, review reports, account deletion, paid voice and Start Conversation reach `https://eyvoya.com`; only the app's own origin is admitted (`src/lib/app-cors.server.ts`).
- Email/password sign-in directly in the packaged app. The optional browser provider handoff is not exposed in the iPhone app; the website and Android app keep their existing Google sign-in.
- Permission before a voice goes to OpenAI; reporting and hiding reviews; deleting an account in the app. Deletion was tested with a temporary account that no longer exists.

- VoiceOver groundwork, 29 December 2026: axe-core on 12 pages, the menu, the AI permission and an open report form, at iPhone and iPad sizes, plus Arabic Home: no violations left. `ScreenReaderFocus` moves the reading position to each new page heading and into the first language screen. This is not a VoiceOver run on a device.
- A guest without an account started and closed a real Start Conversation session on eyvoya.com, using the app's origin and no access token.

Not checked, because it needs a Mac or a real iPhone: compiling, signing, microphone, spoken voices, VoiceOver, email sign-up confirmation and password sign-in, Start Conversation audio.

## Order of steps

1. **Publish the website.** Done 29 December 2026. Publish again before any app build that depends on newer server changes.
2. **Compile check, no membership needed.** Connect the project to GitHub (editor: + menu, GitHub), add that repository at codemagic.io, run "EYVOYA iPhone - compile check".
3. **Apple Developer Program:** active, confirmed by the owner 29 December 2026. Individual: your legal name is shown as the seller. Company: needs a D-U-N-S number.
4. **App Store Connect:** register `com.eyvoya.app`, create the app, add one team API key in Codemagic as `EYVOYA` (reuse the Happy Day key when one exists: team keys cover every app in the Apple account, and Lovable's Apple connection cannot build this Capacitor app or show the key again), then in Codemagic generate and upload an Apple Distribution certificate, create an App Store Connect profile for `com.eyvoya.app` at developer.apple.com, and fetch it into Codemagic. Use a personal Codemagic account: 250 free Mac minutes a month, none in a Team (checked 29 December 2026).
5. Run "EYVOYA iPhone - send to TestFlight", install with the TestFlight app, and work through the device list below.
6. **Sign-in:** email/password only in the iPhone app. The website and Android app keep their existing Google sign-in. No Sign in with Apple Services ID or key is needed for this choice.
7. Screenshots (iPhone medium display, 1206 x 2622, and iPad 13-inch, 2064 x 2752, checked 29 December 2026), the age rating questions and the listing text, then submit. From April 2027 Apple needs Xcode 27: raise `xcode` in `codemagic.yaml` then.

## Real-device checklist

- Press to Speak, What Can I Eat Today?, review dictation, in at least English, Turkish and Arabic; listening ends by itself; a second search straight after the first.
- Spoken answers with the silent switch on; Pause and Stop; Start Conversation, including a phone call interrupting it.
- Refuse the microphone, speech and location, and hear the explanation; allow them in Settings and try again.
- Email sign-up confirmation, email/password sign-in, sign-out, account deletion with a test account.
- Directions open Google Maps; phone and email links work.
- The whole Home page with VoiceOver, largest text size, and an iPad held both ways.

## Rules for changes

- Installed apps keep calling the website by each server function's file and name. Renaming or moving one breaks apps already on phones.
- `ios/App/CapApp-SPM/Package.swift` is rewritten by `bun run ios:sync`; run that on the Mac, not in the editor's sandbox, whose folder paths differ.

## Building on your own computer

Use Node.js 22+ and Bun. Capacitor CLI 8 requires Node.js 22 or newer.

```sh
bun install
bun run build:ios
bun run ios:verify
```

`build:ios` selects only `vite.ios.config.ts` in `ios` mode, generates the client shell, then validates the output. TanStack may also emit `dist-ios/server/` to prerender the shell at build time. Capacitor's `webDir` includes only `dist-ios/client/`, never that server bundle.

`dist-ios/` is generated output; the build writes its own ignore file there. The `ios` mode follows Vite's usual `.env` and optional `.env.ios` loading rules; no environment or secret files were added or changed. Only existing public browser configuration may enter the app. Never put private credentials in `VITE_*` variables or Capacitor configuration.

The checker requires a nonempty root `index.html`, compiled JavaScript and CSS, and rejects common server/source files, environment files, source maps, and symbolic links. It does not inspect every possible secret, run the app, or certify full functionality.

## Validation record

### Initial implementation — 25 November 2026

Installed: `@capacitor/core`, `@capacitor/ios`, and `@capacitor/cli`, all exactly `8.6.2`. No feature plugins were added. Node in the validation environment was `22.23.5`; Capacitor CLI reported `8.6.2`. Frozen-lockfile installation passed. Previously resolved dependency versions remain represented in the lockfile; Capacitor added its required transitive dependencies.

- Full regression suite: **161 tests passed in 24 files**, including **14 new iOS configuration/output tests**. An initial test-file URL lookup failed in jsdom; corrected to a filesystem path and reran the entire suite successfully.
- Vite configuration resolution (not a build): `ios` mode, `dist-ios` root, `dist-ios/client` browser assets, `dist-ios/server` temporary SSR output, and no native deployment/Nitro plugins.
- Existing web build: latest automated diagnostics reported **build OK**. The original `vite.config.ts` remained byte-for-byte identical.
- Existing web browser flow: English selection, typed search for `Esat`, real `Esat restorant` card, and its detail page passed at desktop 1280×1800 and mobile 390×844. No page errors or horizontal overflow were observed. Headless audio could not play the device voice; this is not an iPhone speech test.
- Output guard: `ios:verify` correctly exited with failure because mobile assets have not been generated; it copied/generated nothing.
- `git diff --check`: passed.

**Not run:** the dedicated `build:ios` build, mobile-shell execution, native generation/sync, Mac/Xcode compilation/signing, or physical iPhone testing. This environment automatically validates the existing web build; dedicated manual builds are not performed here. Consequently, `dist-ios/client/index.html` and the prerender pass remain unverified. Run `bun run build:ios` on the Windows development machine before treating the assets as ready. If it fails, stop and report the error before changing web/runtime/security files.

No existing voice, auth, routes, server middleware, generated database clients, database policies, `.env`, `.gitignore`, or publishing/visibility settings were changed. The provisional bundle identifier is not registered. Native/server/login integration remains deferred.

### Changed files

- `package.json`, `bun.lock` — only direct Capacitor dependencies and opt-in mobile commands, plus their required lockfile resolution.
- `capacitor.config.ts`, `vite.ios.config.ts` — isolated mobile configuration.
- `scripts/ios-build-options.ts`, `scripts/verify-ios-build.ts` — shared build settings and read-only asset/sync guard.
- `src/test/ios-configuration.test.ts` — focused tests.
- `docs/ios-setup.md` — Windows preparation, Mac handoff, limitations, and this report.
- `AGENTS.md`, `roadmap.md` — architecture rules and implementation checklist.
- `.lovable/plan/eyvoya-ios-implementation-plan-2026-11-25.md` — approved plan archive; the temporary `.lovable/plan.md` was removed by plan archival.

### Readiness review — 29 December 2026

Run in a temporary copy; nothing generated was added to the project.

- `build:ios` **passes** (45 scripts, 1 stylesheet, 1.6 MB, one prerendered shell), so the earlier "unverified" note is resolved.
- The packaged shell opens Home, Restaurants, Add Your Restaurant, Privacy and Contact, and loads real listings. The logo and the Perth picture are missing (404): `/__l5e/` addresses are relative to the website.
- `cap add ios` **works on Linux** with Swift Package Manager. Compiling and signing still need Xcode 26 or later.
- The generated `Info.plist` has no microphone, speech or location text, a default icon and splash, and lists `armv7`.
- Relative addresses that fail in the packaged app: `/api/live` (the relay also rejects other origins), `/api/tts`, `/api/transcribe` and the feedback server functions.
- `window.location.origin` is unusable for sign-up confirmation and password recovery in the app; those links use the public website. Email/password sign-in does not need a browser return.
- WebKit exposes `webkitSpeechRecognition` inside apps but refuses it without `NSSpeechRecognitionUsageDescription`; confirm on a real iPhone, with a native speech plugin as the fallback.
- App Review gaps at that review: account deletion inside the app (5.1.1(v)), an equivalent login beside Google (4.8; resolved by choosing email-only sign-in on iPhone), review reporting and author blocking (1.2), consent before voice goes to an AI provider (5.1.2(i)), minimum functionality (4.2).
- Layout: ten pages at eight iPhone/iPad sizes in English and Home at three sizes in the other nine languages. Fixed: button text wider than the screen, input text under 16px (Safari zooms in), and a language mismatch while loading. Chromium with touch emulation, not Safari or a real device.
