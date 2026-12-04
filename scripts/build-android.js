const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const android = path.join(root, "android");

function findJava() {
  const executable = process.platform === "win32" ? "java.exe" : "java";
  if (process.env.JAVA_HOME) {
    const configured = path.join(process.env.JAVA_HOME, "bin", executable);
    if (fs.existsSync(configured)) return configured;
  }

  if (process.platform === "win32" && process.env.ProgramFiles) {
    const microsoft = path.join(process.env.ProgramFiles, "Microsoft");
    if (fs.existsSync(microsoft)) {
      const jdks = fs.readdirSync(microsoft)
        .filter((entry) => entry.startsWith("jdk-21"))
        .sort()
        .reverse();
      for (const jdk of jdks) {
        const candidate = path.join(microsoft, jdk, "bin", "java.exe");
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }

  return "java";
}

const java = findJava();
const sdk = process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  (process.platform === "win32" && process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, "Android", "Sdk")
    : "");

if (sdk && fs.existsSync(sdk)) {
  const sdkPath = process.platform === "win32"
    ? sdk.replaceAll("\\", "\\\\")
    : sdk.replaceAll("\\", "/");
  fs.writeFileSync(path.join(android, "local.properties"), `sdk.dir=${sdkPath}\n`);
}

const wrapperJar = path.join(android, "gradle", "wrapper", "gradle-wrapper.jar");
const result = spawnSync(java, ["-jar", wrapperJar, ":app:assembleDebug"], {
  cwd: android,
  stdio: "inherit",
});

if (result.status !== 0) {
  process.exit(result.status || 1);
}

const source = path.join(android, "app", "build", "outputs", "apk", "debug", "app-debug.apk");
const output = path.join(root, "compilaciones", "android");
fs.mkdirSync(output, { recursive: true });
const destination = path.join(output, "D-y-V-Gestor-1.0.0-Android-debug.apk");
fs.copyFileSync(source, destination);
console.log(`APK creado en ${destination}`);
