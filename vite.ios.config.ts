import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { iosBuildOptions } from "./scripts/ios-build-options";

// Opt-in only: the website continues using the unchanged vite.config.ts.
// The wrapper provides React, Tailwind, paths, and TanStack once each.
export default defineConfig(iosBuildOptions);