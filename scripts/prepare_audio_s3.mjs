#!/usr/bin/env node
/**
 * scripts/prepare_audio_s3.mjs
 *
 * Skrip sinkronisasi durasi & mastering audio Season 3 (-14 LUFS, True Peak -1.5 dB):
 * 1. Membaca `src/data/season3/<slug>/audio_manifest.json` dan WAV mentah di `cache/tts/s3/<slug>/`.
 * 2. Fallback aman: bila segmen TTS tertentu belum ter-generate (mis. kuota token habis),
 *    memakai silent placeholder sesuai `estimatedDurationSec` agar 5 master MP3 tetap valid.
 * 3. Memakai ulang BGM Season 1/2 (`public/audio/bgm/bgm_playful_soft.mp3` & crossfade 2 dtk
 *    ke `bgm_calm_outro.mp3`) tanpa menduplikasi file BGM.
 * 4. Menggabungkan VO + seluruh cue SFX Season 3 + BGM di Node PCM 48 kHz stereo lalu
 *    menjalankan two-pass FFmpeg `loudnorm` ke `public/audio/mixed/s3/<slug>-mix.mp3`.
 * 5. Mengukur durasi aktual file master MP3 via `ffprobe` (`mixedAudioDurationSec` &
 *    `mixedAudioDurationInFrames`) dan menyimpannya ke `src/data/season3/<slug>/audio_manifest.json`
 *    serta `public/audio/mixed/s3/<slug>-manifest.json` agar `calculateMetadata` (+90f opening)
 *    tidak pernah memotong audio outro.
 */

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const EPISODE_SLUGS = ["s3e1", "s3e2", "s3e3", "s3e4", "s3e5"];
const TARGET_LUFS = -14;
const TARGET_TP = -1.5;
const TARGET_LRA = 11;
const SAMPLE_RATE = 48000;
const CHANNELS = 2;

const VOL = {
  tts: 1.0,
  sfx: 0.65,
  bgm: 0.15,
};

function findBinary(name) {
  const envKey = name === "ffmpeg" ? "FFMPEG_PATH" : "FFPROBE_PATH";
  if (process.env[envKey] && fs.existsSync(process.env[envKey])) {
    return process.env[envKey];
  }
  const probe = spawnSync(name, ["-version"], { stdio: "ignore" });
  if (!probe.error && probe.status === 0) return name;

  const ext = process.platform === "win32" ? ".exe" : "";
  const remotionDir = path.resolve(process.cwd(), "node_modules", "@remotion");
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (entry.startsWith("compositor-")) {
        const candidate = path.join(remotionDir, entry, `${name}${ext}`);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error(`Binary "${name}" tidak ditemukan.`);
}

function probeDurationSec(ffprobeCmd, filePath) {
  const out = execFileSync(
    ffprobeCmd,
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
  const dur = Number.parseFloat(out);
  if (!Number.isFinite(dur) || dur <= 0) {
    throw new Error(`Durasi audio tidak valid untuk "${filePath}": "${out}"`);
  }
  return Math.round(dur * 1000) / 1000;
}

function isValidNonSilentWav(ffprobeCmd, absPath) {
  if (!fs.existsSync(absPath)) return false;
  if (fs.statSync(absPath).size < 4096) return false;
  const dur = probeDurationSec(ffprobeCmd, absPath);
  if (dur < 0.35) return false;
  const buf = fs.readFileSync(absPath);
  if (buf.length <= 44 || buf.toString("ascii", 0, 4) !== "RIFF") return false;
  const step = Math.max(2, Math.floor((buf.length - 44) / 2000) * 2);
  for (let i = 44; i + 1 < buf.length; i += step) {
    if (Math.abs(buf.readInt16LE(i)) > 120) return true;
  }
  return false;
}

function runFfmpeg(ffmpegCmd, args) {
  const res = spawnSync(ffmpegCmd, args, {
    encoding: "utf-8",
    maxBuffer: 25 * 1024 * 1024,
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`FFmpeg error (exit ${res.status}):\n${res.stderr}`);
  }
  return res.stderr;
}

const decodeCache = new Map();
function decodeToFloat32Stereo(ffmpegCmd, absPath) {
  if (decodeCache.has(absPath)) return decodeCache.get(absPath);
  const tmpWav = path.join(
    os.tmpdir(),
    `aruna-s3dec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.wav`,
  );
  try {
    runFfmpeg(ffmpegCmd, [
      "-hide_banner",
      "-y",
      "-i",
      absPath,
      "-ac",
      String(CHANNELS),
      "-ar",
      String(SAMPLE_RATE),
      "-c:a",
      "pcm_s16le",
      tmpWav,
    ]);
    const buf = fs.readFileSync(tmpWav);
    let offset = 12;
    let dataOffset = 44;
    let dataSize = buf.length - 44;
    while (offset + 8 <= buf.length) {
      const id = buf.toString("ascii", offset, offset + 4);
      const sz = buf.readUInt32LE(offset + 4);
      if (id === "data") {
        dataOffset = offset + 8;
        dataSize = Math.min(sz, buf.length - dataOffset);
        break;
      }
      offset += 8 + sz + (sz % 2);
    }
    const sampleCount = Math.floor(dataSize / 2);
    const out = new Float32Array(sampleCount);
    for (let i = 0; i < sampleCount; i++) {
      out[i] = buf.readInt16LE(dataOffset + i * 2) / 32768;
    }
    decodeCache.set(absPath, out);
    return out;
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
}

function writeFloat32StereoWav(filePath, floatData) {
  const dataBytes = floatData.length * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(CHANNELS, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * CHANNELS * 2, 28);
  buf.writeUInt16LE(CHANNELS * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < floatData.length; i++) {
    const s = Math.max(-0.999, Math.min(0.999, floatData[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

function addClipToMix(mixBuf, clipBuf, startSec, gain, fadeInSec = 0.015, fadeOutSec = 0.02) {
  const startFrame = Math.max(0, Math.round(startSec * SAMPLE_RATE));
  const clipFrames = Math.floor(clipBuf.length / CHANNELS);
  const totalMixFrames = Math.floor(mixBuf.length / CHANNELS);
  const fadeInFrames = Math.round(fadeInSec * SAMPLE_RATE);
  const fadeOutFrames = Math.round(fadeOutSec * SAMPLE_RATE);

  for (let f = 0; f < clipFrames; f++) {
    const dstF = startFrame + f;
    if (dstF >= totalMixFrames) break;
    let env = 1;
    if (fadeInFrames > 0 && f < fadeInFrames) env *= f / fadeInFrames;
    if (fadeOutFrames > 0 && f > clipFrames - fadeOutFrames) {
      env *= Math.max(0, (clipFrames - f) / fadeOutFrames);
    }
    const g = gain * env;
    mixBuf[dstF * 2] += clipBuf[f * 2] * g;
    mixBuf[dstF * 2 + 1] += clipBuf[f * 2 + 1] * g;
  }
}

function addLoopingBgmToMix(mixBuf, bgmBuf, startSec, endSec, gain, fadeInSec, fadeOutSec) {
  const bgmFrames = Math.floor(bgmBuf.length / CHANNELS);
  if (bgmFrames <= 0) return;
  const totalMixFrames = Math.floor(mixBuf.length / CHANNELS);
  const startF = Math.max(0, Math.round(startSec * SAMPLE_RATE));
  const endF = Math.min(totalMixFrames, Math.round(endSec * SAMPLE_RATE));
  const segLen = Math.max(1, endF - startF);
  const fadeInF = Math.round(fadeInSec * SAMPLE_RATE);
  const fadeOutF = Math.round(fadeOutSec * SAMPLE_RATE);

  for (let i = 0; i < segLen; i++) {
    const srcF = i % bgmFrames;
    const dstF = startF + i;
    let env = 1;
    if (fadeInF > 0 && i < fadeInF) env *= i / fadeInF;
    if (fadeOutF > 0 && i > segLen - fadeOutF) {
      env *= Math.max(0, (segLen - i) / fadeOutF);
    }
    const g = gain * env;
    mixBuf[dstF * 2] += bgmBuf[srcF * 2] * g;
    mixBuf[dstF * 2 + 1] += bgmBuf[srcF * 2 + 1] * g;
  }
}

function processEpisode({ slug, ffmpegCmd, ffprobeCmd, dryRun }) {
  const srcManifestPath = path.resolve(
    process.cwd(),
    "src",
    "data",
    "season3",
    slug,
    "audio_manifest.json",
  );
  const pubManifestPath = path.resolve(
    process.cwd(),
    "public",
    "audio",
    "mixed",
    "s3",
    `${slug}-manifest.json`,
  );
  const manifest = JSON.parse(fs.readFileSync(srcManifestPath, "utf-8"));
  const fps = manifest.fps || 30;
  const publicDir = path.resolve(process.cwd(), "public");

  let realVoCount = 0;
  let placeholderVoCount = 0;
  let cursor = 0.8;
  let outroStartSec = null;

  for (const seg of manifest.segments) {
    seg.startSec = Math.round(cursor * 1000) / 1000;
    if (seg.section === "outro" && outroStartSec === null) {
      outroStartSec = seg.startSec;
    }
    const wavAbs = path.resolve(process.cwd(), seg.ttsCachePath);
    if (isValidNonSilentWav(ffprobeCmd, wavAbs)) {
      const actual = probeDurationSec(ffprobeCmd, wavAbs);
      // Selaraskan cue sfx_bobo_hmm yang ditujukan di awal jeda berpikir 3 dtk
      for (const cue of seg.sfxCues || []) {
        if (
          cue.file.endsWith("sfx_bobo_hmm.mp3") &&
          cue.offsetSec >= seg.estimatedDurationSec - 0.5
        ) {
          cue.offsetSec = Math.round((actual + 0.18) * 100) / 100;
        }
      }
      seg.actualDurationSec = actual;
      realVoCount++;
      cursor += actual + seg.pauseAfterSec;
    } else {
      seg.actualDurationSec = null;
      placeholderVoCount++;
      cursor += seg.estimatedDurationSec + seg.pauseAfterSec;
    }
  }

  manifest.realVoCount = realVoCount;
  manifest.placeholderVoCount = placeholderVoCount;
  manifest.hasFinalTts = placeholderVoCount === 0;
  if (outroStartSec !== null) {
    manifest.outroStartSec = outroStartSec;
  }

  const totalSec = Math.max(manifest.targetDurationSec || 180, Math.ceil(cursor + 1.5));
  manifest.totalDurationSec = Math.round(totalSec * 1000) / 1000;
  manifest.totalDurationInFrames = Math.round(manifest.totalDurationSec * fps);

  const outAbs = path.join(publicDir, manifest.mixedTrackPublicPath);
  let sfxCount = 0;
  for (const seg of manifest.segments) {
    for (const cue of seg.sfxCues || []) {
      if (fs.existsSync(path.join(publicDir, cue.file))) sfxCount++;
    }
  }

  console.log(
    `[AUDIO ${slug}] Durasi=${totalSec.toFixed(2)}s (${manifest.totalDurationInFrames}f) | VO asli=${realVoCount}/${manifest.segments.length} (placeholder=${placeholderVoCount}) | SFX=${sfxCount}`,
  );

  if (dryRun) return;

  const totalFrames = Math.ceil(totalSec * SAMPLE_RATE);
  const mixBuf = new Float32Array(totalFrames * CHANNELS);

  const resolvedOutroStart = Math.min(
    totalSec - 4,
    Math.max(10, manifest.outroStartSec || totalSec - 22),
  );

  // 1. Reuse BGM Utama (loop + fade-in 1 dtk + crossfade keluar 2 dtk)
  const bgmMainPath = path.join(publicDir, manifest.bgmTrack);
  if (fs.existsSync(bgmMainPath)) {
    const bgmMain = decodeToFloat32Stereo(ffmpegCmd, bgmMainPath);
    addLoopingBgmToMix(
      mixBuf,
      bgmMain,
      0,
      Math.min(totalSec, resolvedOutroStart + 2.0),
      VOL.bgm,
      1.0,
      2.0,
    );
  }

  // 2. Reuse BGM Outro (crossfade masuk 2 dtk + fade-out akhir 2 dtk)
  const bgmOutroPath = path.join(publicDir, manifest.outroBgmTrack);
  if (fs.existsSync(bgmOutroPath)) {
    const bgmOutro = decodeToFloat32Stereo(ffmpegCmd, bgmOutroPath);
    addLoopingBgmToMix(
      mixBuf,
      bgmOutro,
      resolvedOutroStart,
      totalSec,
      VOL.bgm,
      2.0,
      2.0,
    );
  }

  // 3. VO asli (atau silent placeholder bila kosong) + seluruh cue SFX Season 3
  for (const seg of manifest.segments) {
    const wavAbs = path.resolve(process.cwd(), seg.ttsCachePath);
    if (seg.actualDurationSec !== null && fs.existsSync(wavAbs)) {
      const clip = decodeToFloat32Stereo(ffmpegCmd, wavAbs);
      addClipToMix(mixBuf, clip, seg.startSec, VOL.tts, 0.012, 0.015);
    }

    for (const cue of seg.sfxCues || []) {
      const sfxAbs = path.join(publicDir, cue.file);
      if (!fs.existsSync(sfxAbs)) {
        throw new Error(`File SFX tidak ditemukan: public/${cue.file}`);
      }
      const clip = decodeToFloat32Stereo(ffmpegCmd, sfxAbs);
      const gain = (cue.volumeScale ?? 1.0) * VOL.sfx;
      addClipToMix(
        mixBuf,
        clip,
        Math.max(0, seg.startSec + (cue.offsetSec || 0)),
        gain,
        0.01,
        0.02,
      );
    }
  }

  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  const tmpRaw = path.join(os.tmpdir(), `aruna-${slug}-raw-${Date.now()}.wav`);

  try {
    writeFloat32StereoWav(tmpRaw, mixBuf);

    // Two-pass loudnorm ke standar YouTube -14 LUFS, True Peak -1.5 dB
    const pass1Stderr = runFfmpeg(ffmpegCmd, [
      "-hide_banner",
      "-i",
      tmpRaw,
      "-af",
      `loudnorm=I=${TARGET_LUFS}:TP=${TARGET_TP}:LRA=${TARGET_LRA}:print_format=json`,
      "-f",
      "null",
      "-",
    ]);

    const jsonMatch = pass1Stderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
    let pass2Filter = `loudnorm=I=${TARGET_LUFS}:TP=${TARGET_TP}:LRA=${TARGET_LRA}`;
    let inputI = "n/a";
    if (jsonMatch) {
      const st = JSON.parse(jsonMatch[0]);
      inputI = st.input_i;
      if (st.input_i !== "-inf" && Number.isFinite(Number.parseFloat(st.input_i))) {
        pass2Filter = [
          `loudnorm=I=${TARGET_LUFS}`,
          `TP=${TARGET_TP}`,
          `LRA=${TARGET_LRA}`,
          `measured_I=${st.input_i}`,
          `measured_TP=${st.input_tp}`,
          `measured_LRA=${st.input_lra}`,
          `measured_thresh=${st.input_thresh}`,
          `offset=${st.target_offset}`,
          "linear=true",
        ].join(":");
      }
    }

    runFfmpeg(ffmpegCmd, [
      "-hide_banner",
      "-y",
      "-i",
      tmpRaw,
      "-af",
      pass2Filter,
      "-c:a",
      "libmp3lame",
      "-b:a",
      "192k",
      "-ar",
      String(SAMPLE_RATE),
      outAbs,
    ]);

    // Ukur durasi aktual MP3 hasil encode via ffprobe agar outro tidak pernah terpotong
    const actualMp3Sec = probeDurationSec(ffprobeCmd, outAbs);
    manifest.mixedAudioDurationSec = actualMp3Sec;
    manifest.mixedAudioDurationInFrames = Math.ceil(actualMp3Sec * fps);
    manifest.totalDurationInFrames = Math.max(
      manifest.totalDurationInFrames,
      manifest.mixedAudioDurationInFrames,
    );

    const json = `${JSON.stringify(manifest, null, 2)}\n`;
    fs.writeFileSync(srcManifestPath, json, "utf-8");
    fs.mkdirSync(path.dirname(pubManifestPath), { recursive: true });
    fs.writeFileSync(pubManifestPath, json, "utf-8");

    const sizeMb = (fs.statSync(outAbs).size / (1024 * 1024)).toFixed(2);
    console.log(
      `   -> [OK] ${manifest.mixedTrackPublicPath} (${sizeMb} MB, ${actualMp3Sec.toFixed(2)}s / ${manifest.mixedAudioDurationInFrames}f) | Awal: ${inputI} LUFS -> Target: ${TARGET_LUFS} LUFS`,
    );
  } finally {
    if (fs.existsSync(tmpRaw)) fs.unlinkSync(tmpRaw);
  }
}

function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const runAll =
    args.includes("--all") || args.filter((a) => !a.startsWith("-")).length === 0;
  const targets = runAll
    ? EPISODE_SLUGS
    : args.filter((a) => !a.startsWith("-")).map((a) => a.toLowerCase());

  const ffmpegCmd = findBinary("ffmpeg");
  const ffprobeCmd = findBinary("ffprobe");

  console.log(`[prepare_audio_s3] ffmpeg : ${ffmpegCmd}`);
  console.log(`[prepare_audio_s3] ffprobe: ${ffprobeCmd}`);

  for (const slug of targets) {
    if (!EPISODE_SLUGS.includes(slug)) {
      throw new Error(`Slug tidak dikenal: "${slug}"`);
    }
    processEpisode({ slug, ffmpegCmd, ffprobeCmd, dryRun });
  }
  console.log("[prepare_audio_s3] Selesai.");
}

try {
  main();
} catch (err) {
  console.error(`[ERROR] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
