/** Short public code a guest uses to check a review's approval status, e.g. EW-1A2B3C. */
export function makeStatusCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(3));
  return "EW-" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}
