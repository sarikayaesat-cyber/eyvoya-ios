import type { LovableViteTanstackOptions } from "@lovable.dev/vite-tanstack-config";

export const IOS_OUTPUT_DIR = "dist-ios";
export const IOS_WEB_DIR = `${IOS_OUTPUT_DIR}/client`;

// Shared build-tool settings only. Nothing in src/ imports this module.
export const iosBuildOptions = {
  // No website-server deployment. TanStack still emits a temporary SSR bundle
  // to prerender the SPA shell; Capacitor copies only the client directory.
  nitro: false,
  vite: {
    build: {
      outDir: IOS_OUTPUT_DIR,
      sourcemap: false,
    },
  },
  tanstackStart: {
    server: { entry: "server" },
    spa: {
      enabled: true,
      maskPath: "/",
      prerender: {
        outputPath: "/index.html",
        crawlLinks: false,
        retryCount: 0,
      },
    },
    // Never discover/prerender private or account-specific routes.
    // TanStack's prerender pass adds the SPA shell separately.
    prerender: {
      enabled: true,
      autoStaticPathsDiscovery: false,
      crawlLinks: false,
    },
    pages: [],
  },
} satisfies LovableViteTanstackOptions;