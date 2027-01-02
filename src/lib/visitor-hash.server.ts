import process from "node:process";
import { getRequest } from "@tanstack/react-start/server";

/** An anonymous code for the visitor's network address. The address itself is never stored. */
export async function visitorHash(purpose: string): Promise<string | null> {
  const secret = process.env["LOVABLE_API_KEY"];
  if (!secret) return null;
  const ip = getRequest().headers.get("cf-connecting-ip") ?? "local-preview";
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${purpose}:${ip}`));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
