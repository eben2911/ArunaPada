import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

type BinaryName = "ffmpeg" | "ffprobe";

const REMOTION_COMPOSITOR_PACKAGES = [
  "@remotion/compositor-win32-x64-msvc",
  "@remotion/compositor-darwin-arm64",
  "@remotion/compositor-darwin-x64",
  "@remotion/compositor-linux-x64-gnu",
  "@remotion/compositor-linux-x64-musl",
  "@remotion/compositor-linux-arm64-gnu",
  "@remotion/compositor-linux-arm64-musl",
];

function isExecutableInPath(cmd: string): boolean {
  const res = spawnSync(cmd, ["-version"], { stdio: "ignore" });
  return !res.error && res.status === 0;
}

/**
 * Mencari lokasi binary ffmpeg / ffprobe:
 * 1. Env var FFMPEG_PATH / FFPROBE_PATH (jika diset manual)
 * 2. PATH sistem (instalasi FFmpeg global)
 * 3. Fallback otomatis ke binary bawaan @remotion/compositor di node_modules
 */
export function resolveMediaBinary(name: BinaryName): {
  command: string;
  source: "env" | "system" | "remotion-bundled";
} {
  const envKey = name === "ffmpeg" ? "FFMPEG_PATH" : "FFPROBE_PATH";
  const envPath = process.env[envKey]?.trim();
  if (envPath && fs.existsSync(envPath)) {
    return { command: envPath, source: "env" };
  }

  if (isExecutableInPath(name)) {
    return { command: name, source: "system" };
  }

  const exeName = process.platform === "win32" ? `${name}.exe` : name;
  const nodeModulesDir = path.resolve(process.cwd(), "node_modules");

  for (const pkg of REMOTION_COMPOSITOR_PACKAGES) {
    const candidate = path.join(nodeModulesDir, pkg, exeName);
    if (fs.existsSync(candidate)) {
      return { command: candidate, source: "remotion-bundled" };
    }
  }

  throw new Error(
    `Binary "${name}" tidak ditemukan di PATH sistem maupun di @remotion/compositor.\n` +
      `Pasang FFmpeg di Windows dengan: winget install --id Gyan.FFmpeg -e`,
  );
}

/**
 * Membaca durasi presisi file audio/video (dalam detik) menggunakan ffprobe.
 */
export function probeMediaDuration(filePath: string): number {
  const { command } = resolveMediaBinary("ffprobe");
  const output = execFileSync(
    command,
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf-8" },
  ).trim();

  const duration = Number.parseFloat(output);
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(
      `Gagal membaca durasi audio yang valid dari "${filePath}" (output ffprobe: "${output}")`,
    );
  }

  return Math.round(duration * 1000) / 1000;
}
