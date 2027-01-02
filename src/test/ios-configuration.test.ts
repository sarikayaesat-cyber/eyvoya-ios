import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import capacitorConfig from "../../capacitor.config";
import { IOS_WEB_DIR, iosBuildOptions } from "../../scripts/ios-build-options";
import { inspectIosBuild } from "../../scripts/verify-ios-build";

const temporaryRoots: string[] = [];

function fixture(withAssets = true): string {
  const root = mkdtempSync(join(tmpdir(), "eyvoya-ios-test-"));
  temporaryRoots.push(root);
  if (withAssets) {
    const assets = join(root, IOS_WEB_DIR, "_build/assets");
    mkdirSync(assets, { recursive: true });
    // Contents are irrelevant: these tests cover packaging/file boundaries.
    writeFileSync(join(root, IOS_WEB_DIR, "index.html"), "generated shell fixture");
    writeFileSync(join(assets, "index.js"), "export {};");
    writeFileSync(join(assets, "styles.css"), "fixture");
  }
  return root;
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("isolated iOS configuration", () => {
  it("packages only the isolated client directory, not the website output", () => {
    expect(capacitorConfig.webDir).toBe("dist-ios/client");
    expect(iosBuildOptions.vite.build.outDir).toBe("dist-ios");
    expect(capacitorConfig.webDir).not.toBe("dist/client");
    expect(iosBuildOptions.nitro).toBe(false);
  });

  it("generates only an index shell without discovering private routes", () => {
    expect(iosBuildOptions.tanstackStart.spa.enabled).toBe(true);
    expect(iosBuildOptions.tanstackStart.spa.prerender.outputPath).toBe("/index.html");
    expect(iosBuildOptions.tanstackStart.prerender.autoStaticPathsDiscovery).toBe(false);
    expect(iosBuildOptions.tanstackStart.prerender.crawlLinks).toBe(false);
    expect(iosBuildOptions.tanstackStart.pages).toEqual([]);
  });

  it("does not load a remote website or permit cleartext traffic", () => {
    expect(capacitorConfig).not.toHaveProperty("server");
    expect(iosBuildOptions.vite.build.sourcemap).toBe(false);
  });

  it("leaves existing web commands intact and installs matching Capacitor versions", () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8")) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(pkg.scripts["build"]).toBe("vite build");
    expect(pkg.scripts["dev"]).toBe("vite dev");
    expect(pkg.scripts["build:dev"]).toBe("vite build --mode development");
    expect(pkg.dependencies["@capacitor/core"]).toBe("8.6.2");
    expect(pkg.dependencies["@capacitor/ios"]).toBe("8.6.2");
    expect(pkg.devDependencies["@capacitor/cli"]).toBe("8.6.2");
  });
});

describe("read-only iOS output checks", () => {
  it("accepts client assets while excluding the adjacent temporary server bundle", async () => {
    const root = fixture();
    mkdirSync(join(root, "dist-ios/server"), { recursive: true });
    writeFileSync(join(root, "dist-ios/server/server.js"), "temporary server fixture");
    const result = await inspectIosBuild(root);
    expect(result.errors).toEqual([]);
    expect(result.javascriptFiles).toBe(1);
    expect(result.stylesheetFiles).toBe(1);
  });

  it("fails rather than syncing missing mobile output", async () => {
    expect((await inspectIosBuild(fixture(false))).errors.length).toBeGreaterThan(0);
  });

  it("requires a nonempty root index file", async () => {
    const root = fixture();
    writeFileSync(join(root, IOS_WEB_DIR, "index.html"), "");
    expect((await inspectIosBuild(root)).errors.length).toBeGreaterThan(0);
  });

  it("requires compiled JavaScript, not source files", async () => {
    const root = fixture();
    rmSync(join(root, IOS_WEB_DIR, "_build/assets/index.js"));
    const result = await inspectIosBuild(root);
    expect(result.javascriptFiles).toBe(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it.each(["server/private.js", ".env", "private.server.js", "source.ts", "index.js.map"])(
    "rejects forbidden packaged file %s",
    async (name) => {
      const root = fixture();
      const path = join(root, IOS_WEB_DIR, name);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, "fixture");
      expect((await inspectIosBuild(root)).errors.length).toBeGreaterThan(0);
    },
  );

  it("requires a separately generated native project before sync", async () => {
    const root = fixture();
    expect((await inspectIosBuild(root, true)).errors.length).toBeGreaterThan(0);
    mkdirSync(join(root, "ios/App"), { recursive: true });
    expect((await inspectIosBuild(root, true)).errors).toEqual([]);
  });
});