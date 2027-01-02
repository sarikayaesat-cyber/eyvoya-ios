# src/lib rules

- Speech in the nine non-English languages is turned into English command words by `toEnglish` in `src/lib/voice-lang.ts` (behind `localizeSearch`) before any parser runs; add new spoken words to its lexicon, not to individual parsers, so every voice feature understands them at once.
- Spoken and on-screen wording must exist for all ten languages: English/Turkish beside each feature, the other eight in `src/lib/copy-langs.ts`, shared home/voice/error text in `src/lib/home-copy.ts`; `src/test/ten-languages.test.ts` fails when a language cannot run a food request or its own example commands.
- Restaurant cards for voice results are the shared `PlaceCard`; My Location (`MyLocation.tsx`) owns GPS and city/suburb choice, and "What Can I Eat Today?" only narrows by a place named in the request.
- Press to Speak searches go through `pressSearch` in `src/lib/press-search.ts`; brands, mishearings and food-service words live in `src/lib/hospitality.ts`, and a brand or food that is not listed leads to a question offering real listed places, never to an invented result.
- Only Home's Press to Speak passes `onAutoEnd` to `useRecorder`; review dictation and other microphones stay press-to-stop so long speech is never cut off. The microphone reopens by itself at most once in a row (`retries`), so it cannot loop.
- Home hero text lives in `hero-copy.ts` (all ten languages) and sits on an opaque panel over a decorative photo (`alt=""`), so contrast never depends on the image.
