import { afterEach, describe, expect, it, vi } from "vitest";
import { readCurrentLocation, requestCurrentLocation } from "@/lib/current-location";
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });
describe("GPS location", () => {
  it("stores successful GPS coordinates for directions in the current session", async () => {
    vi.stubGlobal("navigator", { geolocation: { getCurrentPosition: (success: (p: unknown) => void) => success({ coords: { latitude: -31.98, longitude: 115.89, accuracy: 10 } }) } });
    expect(await requestCurrentLocation()).toEqual({ lat: -31.98, lng: 115.89, accuracy: 10 });
    expect(readCurrentLocation()).toEqual({ lat: -31.98, lng: 115.89, accuracy: 10 });
  });
  it("explains denied permission without fabricating a location", async () => {
    vi.stubGlobal("navigator", { geolocation: { getCurrentPosition: (_: unknown, failure: (e: unknown) => void) => failure({ code: 1 }) } });
    await expect(requestCurrentLocation()).rejects.toThrow("Location permission was denied");
    expect(readCurrentLocation()).toBeNull();
  });
});