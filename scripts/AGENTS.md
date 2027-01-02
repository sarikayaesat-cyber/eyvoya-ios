# scripts: iOS build rules
- The iPhone build stays opt-in via `vite.ios.config.ts` and `scripts/`; only `dist-ios/client/` is packaged, so the website build and its server bundle stay out of the app.
- Run the read-only iOS output verifier before native sync, so unsafe or missing assets are never copied.
- App-only behaviour hangs on `IS_IOS_APP` (`src/lib/ios-app.ts`), with Capacitor plugins loaded only in `src/lib/ios-native.ts`; the website and Android app must stay unchanged.
- Never rename or move a `createServerFn` file or function: installed iPhone apps call it by a hash of that path and name.
- The native `ios/` project targets iOS 16.4, the first version whose browser engine supports the app's styles.
