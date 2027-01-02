# Dynamic Voice Language Switching — Plan

## How it fits the current voice system
All free voice goes through one place: the device's own speech engine (read-aloud and listening). Today it is fixed to English (Australian). We add a single "current language" setting that this engine reads, so every feature that already speaks or listens — welcome, voice search, read-aloud of restaurants and reviews, voice review recording, map/directions announcements — switches automatically, without rewriting those features.

- **Welcome and instructions, button labels, spoken announcements**: translated text for all 10 languages (English, Turkish, Arabic, French, German, Spanish, Italian, Chinese, Hindi, Greek). Arabic switches the page to right-to-left.
- **Voice search**: listens in the chosen language. Cuisine words ("Turkish", "coffee", "dessert") get per-language keywords so searches still match the database. Restaurant names are matched as spoken.
- **Restaurants and reviews**: names, addresses and user reviews are read in their original wording, never machine-translated. Fixed labels around them ("Rating 4 out of 5", "Address") are spoken in the chosen language. If a review is in another language, the app says "Original review in English:" before reading it.
- **Voice reviews**: instructions translated; recording uses the chosen language so speech-to-text works; saved text stays exactly as spoken.
- **Maps**: walk/drive commands recognised in every language; announcements and the cancel countdown translated; Google Maps opens with its language set to match.
- **AI conversation (uses credits)**: told which language to speak and reply in; the 5-minute server limit and 4:30 warning stay unchanged (the warning is translated).

## First-time language choice
On first visit, a simple full-screen list of 10 large buttons, each written in its own language ("Türkçe", "العربية"…), shown before the welcome. Saved on the device. A small "Language" button in the header lets people change it later. Device language is pre-selected as a hint.

## Changing language by voice
Anywhere the microphone listens (home voice search, restaurant voice commands), phrases like "Can you speak Turkish with me?", "Türkçe konuş", "Switch back to English", "Parle français" are recognised in all languages — including the language name said in English or natively. The app then switches and says a short confirmation in the new language ("Tamam, artık Türkçe konuşuyorum."). No AI or paid service is used for this.

## Accessibility
- Spoken confirmation after every switch; the page language tag is updated so TalkBack/VoiceOver use the right pronunciation.
- To avoid overlap with screen readers, app speech is not duplicated in live announcements at the same moment (short status text only).
- Sound cues, Pause, Resume, Stop, Replay all kept.

## Cost
Zero additional cost. "Free voice only" stays ON by default; switching uses only device voice.

## Platform limitations (please read before approving)
- **Web, Chrome/Edge (desktop and Android)**: full support — listening and speaking in all 10 languages, voice switching works.
- **iPhone/iPad Safari**: speaking works for all 10 if the voices are installed. Listening works, but iOS asks permission and each listening session needs a tap — hands-free continuous listening is not possible in browsers on iOS.
- **Firefox**: no device speech recognition — users type instead (existing fallback), and can switch by typing "Turkish" or using the Language button.
- **Missing voices**: some devices lack e.g. a Greek or Hindi voice. The app will detect this, say so in English, and offer the Language button; it won't silently speak with the wrong accent.
- **One language per listen**: the microphone listens in the current language. Saying "Speak Turkish" in English works; saying a whole Turkish sentence while set to English may be misheard — the native language name ("Türkçe") is usually still caught.
- **Android/iOS apps**: there are no native apps yet; I can test the web version only, in simulated phone sizes. Real TalkBack/VoiceOver and real-device testing must be done by you on your phones; I will give a short checklist.
- **Translations**: I will write the interface translations; a native speaker should review them, especially Arabic, Hindi, Chinese and Greek.

## Technical details
- New `src/lib/i18n.ts`: language list (code, BCP-47 tag, native name, dir), string dictionaries, `t()` helper, storage + subscribe hook, `detectLanguageRequest(text)` parser with multilingual aliases.
- `native-voice.ts`: voice selection and `rec.lang` read the current language tag; expose `hasVoiceFor(lang)`.
- `use-voice.ts`, `index.tsx`, `restaurants.$id.tsx`, `VoiceAssistant.tsx`, header/footer: replace hard-coded English strings with `t()`; run language-request detection before search/navigation intent.
- `navigation.ts`: multilingual walk/drive/map keywords; `hl=` param on Maps URLs.
- Live relay: pass language in session instructions; translated limit warning.
- `__root.tsx`: set `<html lang dir>` on change.
- Tests: language-request parser and navigation keywords per language.
