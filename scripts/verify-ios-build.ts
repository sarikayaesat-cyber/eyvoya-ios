import { lstat, readFile, readdir } from "node:fs/promises";
import { resolve, relative, join } from "node:path";
import { fileURLToPath } from "node:url";
import { IOS_WEB_DIR } from "./ios-build-options";

export type IosBuildInspection = {
  webDir: string;
  errors: string[];
  javascriptFiles: number;
  stylesheetFiles: number;
};

/** Read-only packaging checks; never builds, deletes, copies, or deploys. */
export async function inspectIosBuild(
  projectRoot = process.cwd(),
  requireNative = false,
): Promise<IosBuildInspection> {
  const webDir = resolve(projectRoot, IOS_WEB_DIR);
  const result: IosBuildInspection = {
    webDir,
    errors: [],
    javascriptFiles: 0,
    stylesheetFiles: 0,
  };

  const directory = await lstat(webDir).catch(() => null);
  if (!directory?.isDirectory() || directory.isSymbolicLink()) {
    result.errors.push("Mobile assets are missing. Run bun run build:ios first.");
    return result;
  }

  const index = await lstat(join(webDir, "index.html")).catch(() => null);
  if (!index?.isFile() || index.isSymbolicLink() || index.size === 0) {
    result.errors.push("Mobile assets need a nonempty index.html at their root.");
  }

  async function inspectDirectory(directoryPath: string): Promise<void> {
    const entries = await readdir(directoryPath, { withFileTypes: true });
    for (const entry of entries) {
      const path = join(directoryPath, entry.name);
      const name = relative(webDir, path).split("\\").join("/");
      if (entry.isSymbolicLink()) {
        result.errors.push(`Do not package symbolic links: ${name}`);
        continue;
      }
      if (
        /(^|\/)(server|node_modules|\.git|\.env(?:\..*)?)(\/|$)/i.test(name) ||
        /\.server\.[^/]+$/i.test(name) ||
        /\.(?:tsx?|jsx|map)$/i.test(name)
      ) {
        result.errors.push(`Do not package server/source/configuration files: ${name}`);
        continue;
      }
      if (entry.isDirectory()) await inspectDirectory(path);
      else if (/\.m?js$/i.test(entry.name)) result.javascriptFiles += 1;
      else if (/\.css$/i.test(entry.name)) result.stylesheetFiles += 1;
    }
  }

  await inspectDirectory(webDir);
  // Pictures are referenced by website address; each needs its packaged copy (scripts/bundle-ios-assets.ts).
  const pictures = await readdir(join(projectRoot, "src/assets")).catch(() => [] as string[]);
  for (const pointer of pictures.filter((name) => name.endsWith(".asset.json"))) {
    const { url } = JSON.parse(await readFile(join(projectRoot, "src/assets", pointer), "utf8")) as { url: string };
    if (!(await lstat(join(webDir, url)).catch(() => null))?.size) result.errors.push(`Picture not packaged: ${pointer}`);
  }
  if (!result.javascriptFiles) result.errors.push("No compiled JavaScript assets were found.");
  if (!result.stylesheetFiles) result.errors.push("No compiled stylesheet assets were found.");

  if (requireNative) {
    const native = await lstat(resolve(projectRoot, "ios/App")).catch(() => null);
    if (!native?.isDirectory() || native.isSymbolicLink()) {
      result.errors.push(
        "The native ios/ project is missing. Restore the ios/ folder from the project before syncing.",
      );
    }
  }

  return result;
}

async function main(): Promise<void> {
  try {
    const result = await inspectIosBuild(process.cwd(), process.argv.includes("--require-native"));
    if (result.errors.length) {
      for (const error of result.errors) console.error(error);
      process.exitCode = 1;
      return;
    }
    console.log(
      `iOS asset checks passed: ${IOS_WEB_DIR} (${result.javascriptFiles} JavaScript files, ${result.stylesheetFiles} stylesheets).`,
    );
    console.log("These checks do not verify voice on a real iPhone, sign-in, or signing.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Could not inspect the iOS assets.");
    process.exitCode = 1;
  }
}

const invokedPath = process.argv[1];
if (invokedPath && resolve(invokedPath) === fileURLToPath(import.meta.url)) {
  void main();
}