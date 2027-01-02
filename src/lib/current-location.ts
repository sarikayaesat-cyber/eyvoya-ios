import { getLang } from "./i18n";
import { IS_IOS_APP } from "./ios-app";
import { loadGeolocation } from "./ios-native";
import { storeCopy } from "./store-copy";

export type CurrentLocation = { lat: number; lng: number; accuracy: number };
const KEY = "eyesway-current-location";

/** Session-only GPS coordinates; never saved to the restaurant database. */
export function readCurrentLocation(): CurrentLocation | null {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (value && typeof value === "object" && "lat" in value && "lng" in value && "accuracy" in value && typeof value.lat === "number" && typeof value.lng === "number" && typeof value.accuracy === "number") return { lat: value.lat, lng: value.lng, accuracy: value.accuracy };
  } catch { /* Storage may be unavailable. */ }
  return null;
}

/** In the iPhone app Apple's own permission question is asked once, instead of the web page's second one. */
async function iosLocation(): Promise<CurrentLocation> {
  const { plugin } = await loadGeolocation();
  const denied = () => new Error(storeCopy(getLang()).locationBlocked);
  // Rejects when Location Services are switched off for the whole phone.
  const permission = await plugin.requestPermissions({ permissions: ["location"] }).catch(() => { throw denied(); });
  if (permission.location === "denied") throw denied();
  const { coords } = await plugin.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 })
    .catch(() => { throw new Error("Your current location could not be found. Please try again, or search by suburb."); });
  const location = { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy };
  try { sessionStorage.setItem(KEY, JSON.stringify(location)); } catch { /* GPS still works without storage. */ }
  return location;
}

export function requestCurrentLocation(): Promise<CurrentLocation> {
  if (IS_IOS_APP) return iosLocation();
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("GPS location is not available in this browser. You can still search by restaurant name or suburb."));
    navigator.geolocation.getCurrentPosition((position) => {
      const location = { lat: position.coords.latitude, lng: position.coords.longitude, accuracy: position.coords.accuracy };
      try { sessionStorage.setItem(KEY, JSON.stringify(location)); } catch { /* GPS still works without storage. */ }
      resolve(location);
    }, (error) => {
      reject(new Error(error.code === 1 ? "Location permission was denied. Allow location in your browser settings, or search by suburb. Your location has not been changed." : error.code === 3 ? "Getting your location took too long. Please try again or search by suburb." : "Your current location could not be found. Please check GPS and try again, or search by suburb."));
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  });
}