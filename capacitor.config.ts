import type { CapacitorConfig } from "@capacitor/cli";
import { IOS_WEB_DIR } from "./scripts/ios-build-options";

const config = {
  // Same identifier as the Android app. It becomes permanent once registered with Apple.
  appId: "com.eyvoya.app",
  appName: "EYVOYA",
  webDir: IOS_WEB_DIR,
  loggingBehavior: "debug",
  backgroundColor: "#ffffff",
  ios: {
    // Page styles handle the notch and home bar, so the system must not add its own spacing too.
    contentInset: "never",
  },
  // No server.url: packaged assets, not a production live-reload wrapper.
} satisfies CapacitorConfig;

export default config;