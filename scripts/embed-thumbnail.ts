import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { resolveMediaBinary } from "./ffmpeg-bin";

function printHelp(): void {
  console.log(`
Tanamkan Thumbnail PNG/JPG sebagai Cover Art (attached_pic) ke File Video MP4
Tanpa re-encode (lossless copy video & audio -14 LUFS tetap utuh).

Pemakaian:
  npx tsx scripts/embed-thumbnail.ts <video.mp4> <thumbnail.png> [--out <output.mp4>]

Jika --out tidak diisi, file video input diperbarui langsung secara aman (atomic replace).
`);
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.length < 2 || args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }

  let videoPath = "";
  let thumbPath = "";
  let outPath: string | undefined;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--out") {
      outPath = args[++i];
    } else if (!videoPath) {
      videoPath = a;
    } else if (!thumbPath) {
      thumbPath = a;
    }
  }

  const videoAbs = path.resolve(process.cwd(), videoPath);
  const thumbAbs = path.resolve(process.cwd(), thumbPath);
  const targetAbs = outPath ? path.resolve(process.cwd(), outPath) : videoAbs;

  if (!fs.existsSync(videoAbs)) {
    throw new Error(`File video tidak ditemukan: ${videoAbs}`);
  }
  if (!fs.existsSync(thumbAbs)) {
    throw new Error(`File thumbnail tidak ditemukan: ${thumbAbs}`);
  }

  const { command: ffmpegCmd } = resolveMediaBinary("ffmpeg");
  const { command: ffprobeCmd } = resolveMediaBinary("ffprobe");

  const isInPlace = path.resolve(videoAbs) === path.resolve(targetAbs);
  const ext = path.extname(targetAbs) || ".mp4";
  const tmpWriteAbs = isInPlace
    ? path.join(
        path.dirname(targetAbs),
        `${path.basename(targetAbs, ext)}.cover-tmp${ext}`,
      )
    : targetAbs;

  fs.mkdirSync(path.dirname(targetAbs), { recursive: true });

  const ff = spawnSync(
    ffmpegCmd,
    [
      "-hide_banner",
      "-y",
      "-i",
      videoAbs,
      "-i",
      thumbAbs,
      "-map",
      "0:v:0",
      "-map",
      "0:a?",
      "-map",
      "1:v:0",
      "-c:v:0",
      "copy",
      "-c:a",
      "copy",
      "-c:v:1",
      "copy",
      "-disposition:v:1",
      "attached_pic",
      "-movflags",
      "+faststart",
      tmpWriteAbs,
    ],
    { encoding: "utf-8", maxBuffer: 20 * 1024 * 1024 },
  );

  if (ff.error) {
    throw ff.error;
  }
  if (ff.status !== 0) {
    if (isInPlace && fs.existsSync(tmpWriteAbs)) {
      fs.unlinkSync(tmpWriteAbs);
    }
    throw new Error(`FFmpeg gagal (exit ${ff.status}):\n${ff.stderr}`);
  }

  if (isInPlace) {
    fs.renameSync(tmpWriteAbs, targetAbs);
  }

  // Verifikasi stream cover art (attached_pic) via ffprobe
  const probe = spawnSync(
    ffprobeCmd,
    [
      "-v",
      "error",
      "-show_entries",
      "stream=index,codec_type,codec_name,width,height:stream_disposition=attached_pic",
      "-of",
      "json",
      targetAbs,
    ],
    { encoding: "utf-8" },
  );

  if (probe.status !== 0) {
    throw new Error(`ffprobe gagal memverifikasi hasil: ${probe.stderr}`);
  }

  const parsed = JSON.parse(probe.stdout) as {
    streams: Array<{
      index: number;
      codec_type: string;
      codec_name: string;
      width?: number;
      height?: number;
      disposition?: { attached_pic?: number };
    }>;
  };

  const cover = parsed.streams.find((s) => s.disposition?.attached_pic === 1);
  if (!cover) {
    throw new Error(`Stream attached_pic tidak ditemukan pada hasil: ${targetAbs}`);
  }

  const sizeMb = (fs.statSync(targetAbs).size / (1024 * 1024)).toFixed(1);
  console.log(
    `[OK] ${path.relative(process.cwd(), targetAbs)} (${sizeMb} MB) | Cover: ${cover.codec_name.toUpperCase()} ${cover.width}x${cover.height} (attached_pic=1)`,
  );
}

try {
  main();
} catch (err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`\n[ERROR] ${message}`);
  process.exit(1);
}
