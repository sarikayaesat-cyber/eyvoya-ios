// The iPhone/iPad app is this same project, built with `bun run build:ios` (Vite mode "ios").
// On the website and in the Android app IS_IOS_APP is false at build time, so nothing here changes them.

export const IS_IOS_APP: boolean = import.meta.env.MODE === "ios";
/** The live website; the packaged app has no server of its own and calls this one. */
export const SITE_ORIGIN = "https://eyvoya.com";
/** Where the packaged app's pages live. No website can send this origin. */
export const APP_ORIGIN = "capacitor://localhost";
/** Custom link that brings a finished browser sign-in back into the app (CFBundleURLSchemes in Info.plist). */
export const APP_RETURN_URL = "com.eyvoya.app://signed-in";

export const isAppOrigin = (origin: string | null | undefined): boolean => origin === APP_ORIGIN;

/** Address of one of EYVOYA's own server endpoints: relative on the website, absolute in the app. */
export const serverUrl = (path: string, inApp = IS_IOS_APP): string => (inApp ? `${SITE_ORIGIN}${path}` : path);

/** Origin for links sent by email or used by sign-in; the app's own origin cannot be opened from an email. */
export const publicOrigin = (inApp = IS_IOS_APP): string => (inApp ? SITE_ORIGIN : window.location.origin);
