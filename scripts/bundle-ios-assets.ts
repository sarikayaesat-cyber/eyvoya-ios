// The logo and pictures are served by the website from /__l5e/…; the packaged app needs its own copy at the same path.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { Glob } from "bun";
import { IOS_OUTPUT_DIR, IOS_WEB_DIR } from "./ios-build-options";

const SITE = "https://eyvoya.com";

for await (const pointer of new Glob("src/**/*.asset.json").scan(process.cwd())) {
  const { url } = JSON.parse(await readFile(pointer, "utf8")) as { url: string };
  const response = await fetch(new URL(url, SITE));
  const type = response.headers.get("content-type") ?? "";
  // The website answers unknown addresses with a page, so the type is checked as well as the status.
  if (!response.ok || type.startsWith("text/html")) throw new Error(`Could not copy ${pointer} (${response.status} ${type})`);
  const target = join(resolve(IOS_WEB_DIR), new URL(url, SITE).pathname);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, new Uint8Array(await response.arrayBuffer()));
  console.log(`Packaged ${pointer}`);
}

// Generated output never belongs in source control; the shared .gitignore is managed by the platform.
await writeFile(join(resolve(IOS_OUTPUT_DIR), ".gitignore"), "*\n");
