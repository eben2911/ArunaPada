#!/usr/bin/env node
/**
 * scripts/generate_s2_sfx.mjs
 *
 * Menghasilkan 5 efek suara khusus Season 2 yang lembut, natural, dan ramah
 * telinga balita (<4 tahun / low-stimulation) ke `public/audio/sfx/`:
 * - sfx_clap_soft.mp3      : 3x tepuk tangan hangat ("prok, prok, prok") — S2E2
 * - sfx_footstep_soft.mp3  : 2x hentak kaki empuk di karpet ("duk... duk") — S2E2
 * - sfx_bell_gentle.mp3    : 2x lonceng lembut merdu ("ting... ting...") — S2E3
 * - sfx_wood_tap_soft.mp3  : 2x ketukan balok kayu halus ("tok... tok") — S2E3
 * - sfx_clock_tick_soft.mp3: 4x detak jam dinding kayu pelan ("tik-tok") — S2E5
 *
 * 100% deterministik (seeded PRNG), memakai PCM 48 kHz stereo + encode MP3 192k
 * via FFmpeg (kompatibel Windows & Linux).
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SAMPLE_RATE = 48000;
const CHANNELS = 2;

function findFfmpeg() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  const probe = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" });
  if (!probe.error && probe.status === 0) {
    return "ffmpeg";
  }
  const ext = process.platform === "win32" ? ".exe" : "";
  const remotionDir = path.resolve(process.cwd(), "node_modules", "@remotion");
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (entry.startsWith("compositor-")) {
        const candidate = path.join(remotionDir, entry, `ffmpeg${ext}`);
        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }
    }
  }
  throw new Error("Binary ffmpeg tidak ditemukan.");
}

/** PRNG deterministik (Mulberry32) agar hasil audio selalu konsisten */
function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Biquad filter sederhana (bandpass / lowpass) untuk membentuk warna suara hangat */
function biquadFilter(input, type, freq, q) {
  const out = new Float32Array(input.length);
  const w0 = (2 * Math.PI * freq) / SAMPLE_RATE;
  const alpha = Math.sin(w0) / (2 * q);
  const cosW0 = Math.cos(w0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let a0 = 1;
  let a1 = 0;
  let a2 = 0;

  if (type === "bandpass") {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
    a0 = 1 + alpha;
    a1 = -2 * cosW0;
    a2 = 1 - alpha;
  } else if (type === "lowpass") {
    b0 = (1 - cosW0) / 2;
    b1 = 1 - cosW0;
    b2 = (1 - cosW0) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosW0;
    a2 = 1 - alpha;
  }

  b0 /= a0;
  b1 /= a0;
  b2 /= a0;
  a1 /= a0;
  a2 /= a0;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;

  for (let i = 0; i < input.length; i++) {
    const x0 = input[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    out[i] = y0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }
  return out;
}

/** Normalisasi lembut ke target peak dBFS (ramah telinga balita) */
function normalizeMonoToStereo(mono, targetPeakDb = -4.5) {
  let maxAbs = 0;
  for (let i = 0; i < mono.length; i++) {
    const a = Math.abs(mono[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const targetPeak = Math.pow(10, targetPeakDb / 20);
  const gain = maxAbs > 1e-6 ? targetPeak / maxAbs : 1;

  // Fade-in & fade-out ujung klip 8 ms agar nol klik
  const edge = Math.round(0.008 * SAMPLE_RATE);
  const stereo = new Float32Array(mono.length * CHANNELS);
  for (let i = 0; i < mono.length; i++) {
    let env = 1;
    if (i < edge) env *= i / edge;
    if (i > mono.length - edge) env *= Math.max(0, (mono.length - i) / edge);
    const s = Math.max(-0.98, Math.min(0.98, mono[i] * gain * env));
    stereo[i * 2] = s;
    stereo[i * 2 + 1] = s;
  }
  return stereo;
}

function writeStereoWav(filePath, stereo) {
  const dataBytes = stereo.length * 2;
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
  for (let i = 0; i < stereo.length; i++) {
    buf.writeInt16LE(Math.round(stereo[i] * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

function encodeMp3(ffmpegCmd, stereo, outMp3Path) {
  const tmpWav = path.join(
    os.tmpdir(),
    `aruna-sfx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.wav`,
  );
  try {
    writeStereoWav(tmpWav, stereo);
    fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
    const res = spawnSync(
      ffmpegCmd,
      [
        "-hide_banner",
        "-y",
        "-i",
        tmpWav,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        "-ar",
        String(SAMPLE_RATE),
        outMp3Path,
      ],
      { encoding: "utf-8" },
    );
    if (res.error) throw res.error;
    if (res.status !== 0) {
      throw new Error(`FFmpeg encode gagal: ${res.stderr}`);
    }
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
}

/**
 * 1. sfx_clap_soft.mp3 — 3x tepuk tangan hangat & empuk ("prok, prok, prok")
 */
function buildSoftClap() {
  const durSec = 1.55;
  const total = Math.round(durSec * SAMPLE_RATE);
  const rawNoise = new Float32Array(total);
  const body = new Float32Array(total);
  const rng = createRng(202601);

  const clapTimes = [0.06, 0.48, 0.90];
  for (const t0 of clapTimes) {
    // 4 micro-bursts palm+fingers dalam rentang 24 ms memberi karakter tepuk tangan alami
    const bursts = [
      { dt: 0.0, amp: 0.72, decay: 0.014 },
      { dt: 0.008, amp: 0.95, decay: 0.018 },
      { dt: 0.016, amp: 0.80, decay: 0.024 },
      { dt: 0.022, amp: 0.58, decay: 0.062 },
    ];
    for (const b of bursts) {
      const start = Math.round((t0 + b.dt) * SAMPLE_RATE);
      const len = Math.round(b.decay * 5.5 * SAMPLE_RATE);
      for (let i = 0; i < len && start + i < total; i++) {
        const t = i / SAMPLE_RATE;
        const attack = Math.min(1, t / 0.0025);
        const env = attack * Math.exp(-t / b.decay);
        rawNoise[start + i] += (rng() * 2 - 1) * env * b.amp;
      }
    }

    // Sedikit resonansi rongga telapak tangan (260 Hz)
    const start = Math.round(t0 * SAMPLE_RATE);
    const bodyLen = Math.round(0.08 * SAMPLE_RATE);
    for (let i = 0; i < bodyLen && start + i < total; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.004) * Math.exp(-t / 0.018);
      body[start + i] += Math.sin(2 * Math.PI * 265 * t) * env * 0.22;
    }
  }

  const bp1 = biquadFilter(rawNoise, "bandpass", 1080, 1.25);
  const bp2 = biquadFilter(rawNoise, "bandpass", 1920, 1.55);
  const combined = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    combined[i] = bp1[i] * 1.1 + bp2[i] * 0.65 + body[i];
  }
  const warm = biquadFilter(combined, "lowpass", 3400, 0.707);
  return normalizeMonoToStereo(warm, -3.5);
}

/**
 * 2. sfx_bell_gentle.mp3 — 2x denting lonceng lembut ("ting... ting...")
 */
function buildGentleBell() {
  const durSec = 2.25;
  const total = Math.round(durSec * SAMPLE_RATE);
  const mono = new Float32Array(total);

  // Dua ketukan lonceng kecil manis C6 (1046.5 Hz) dengan overtone lembut
  const strikes = [
    { t0: 0.04, baseHz: 1046.5, amp: 1.0 },
    { t0: 0.80, baseHz: 1046.5, amp: 0.88 },
  ];

  const partials = [
    { ratio: 1.0, amp: 1.0, decay: 0.62 },
    { ratio: 1.0035, amp: 0.28, decay: 0.56 }, // shimmer lembut
    { ratio: 2.0, amp: 0.34, decay: 0.32 },
    { ratio: 2.756, amp: 0.16, decay: 0.19 }, // karakter lonceng klasik
    { ratio: 3.98, amp: 0.06, decay: 0.10 },
  ];

  for (const st of strikes) {
    const start = Math.round(st.t0 * SAMPLE_RATE);
    for (let i = 0; i < total - start; i++) {
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.005); // lembut, tanpa klik keras
      let val = 0;
      for (const p of partials) {
        val +=
          Math.sin(2 * Math.PI * st.baseHz * p.ratio * t) *
          p.amp *
          Math.exp(-t / p.decay);
      }
      mono[start + i] += val * attack * st.amp;
    }
  }

  const smooth = biquadFilter(mono, "lowpass", 5200, 0.707);
  return normalizeMonoToStereo(smooth, -4.2);
}

/**
 * 3. sfx_clock_tick_soft.mp3 — 4x detak jam dinding kayu pelan ("tik... tok... tik... tok...")
 */
function buildSoftClockTick() {
  const durSec = 2.55;
  const total = Math.round(durSec * SAMPLE_RATE);
  const mono = new Float32Array(total);
  const rng = createRng(202603);

  const ticks = [
    { t0: 0.08, f1: 1420, f2: 2280, fBody: 510, amp: 1.0 }, // tik
    { t0: 0.68, f1: 1120, f2: 1790, fBody: 420, amp: 0.88 }, // tok
    { t0: 1.28, f1: 1420, f2: 2280, fBody: 510, amp: 0.92 }, // tik
    { t0: 1.88, f1: 1120, f2: 1790, fBody: 420, amp: 0.82 }, // tok
  ];

  for (const tk of ticks) {
    const start = Math.round(tk.t0 * SAMPLE_RATE);
    const len = Math.round(0.12 * SAMPLE_RATE);
    for (let i = 0; i < len && start + i < total; i++) {
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.0018);
      const click = (rng() * 2 - 1) * Math.exp(-t / 0.0028) * 0.35;
      const wood =
        Math.sin(2 * Math.PI * tk.f1 * t) * Math.exp(-t / 0.011) * 0.75 +
        Math.sin(2 * Math.PI * tk.f2 * t) * Math.exp(-t / 0.0065) * 0.35 +
        Math.sin(2 * Math.PI * tk.fBody * t) * Math.exp(-t / 0.018) * 0.45;
      mono[start + i] += (click + wood) * attack * tk.amp;
    }
  }

  const warm = biquadFilter(mono, "lowpass", 3600, 0.707);
  return normalizeMonoToStereo(warm, -3.5);
}

/**
 * 4. sfx_footstep_soft.mp3 — 2x hentak kaki empuk di karpet ("duk... duk...")
 */
function buildSoftFootstep() {
  const durSec = 1.25;
  const total = Math.round(durSec * SAMPLE_RATE);
  const mono = new Float32Array(total);
  const brush = new Float32Array(total);
  const rng = createRng(202604);

  const steps = [
    { t0: 0.06, fStart: 132, fEnd: 68, amp: 1.0 },
    { t0: 0.56, fStart: 122, fEnd: 64, amp: 0.92 },
  ];

  for (const st of steps) {
    const start = Math.round(st.t0 * SAMPLE_RATE);
    const len = Math.round(0.24 * SAMPLE_RATE);
    let phase = 0;
    for (let i = 0; i < len && start + i < total; i++) {
      const t = i / SAMPLE_RATE;
      const freq = st.fEnd + (st.fStart - st.fEnd) * Math.exp(-t / 0.028);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.008);
      const thump = Math.sin(phase) * attack * Math.exp(-t / 0.055);
      mono[start + i] += thump * st.amp;

      const rugEnv = Math.min(1, t / 0.01) * Math.exp(-t / 0.04);
      brush[start + i] += (rng() * 2 - 1) * rugEnv * 0.25 * st.amp;
    }
  }

  const softBrush = biquadFilter(brush, "lowpass", 520, 0.707);
  for (let i = 0; i < total; i++) {
    mono[i] += softBrush[i];
  }
  const warm = biquadFilter(mono, "lowpass", 900, 0.707);
  return normalizeMonoToStereo(warm, -3.8);
}

/**
 * 5. sfx_wood_tap_soft.mp3 — 2x ketukan balok kayu halus ("tok... tok...")
 */
function buildSoftWoodTap() {
  const durSec = 0.95;
  const total = Math.round(durSec * SAMPLE_RATE);
  const mono = new Float32Array(total);

  const taps = [
    { t0: 0.05, pitch: 1.0, amp: 1.0 },
    { t0: 0.37, pitch: 1.06, amp: 0.88 },
  ];

  for (const tp of taps) {
    const start = Math.round(tp.t0 * SAMPLE_RATE);
    const len = Math.round(0.20 * SAMPLE_RATE);
    for (let i = 0; i < len && start + i < total; i++) {
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.0025);
      const val =
        Math.sin(2 * Math.PI * 660 * tp.pitch * t) * Math.exp(-t / 0.032) * 0.9 +
        Math.sin(2 * Math.PI * 1090 * tp.pitch * t) * Math.exp(-t / 0.018) * 0.45 +
        Math.sin(2 * Math.PI * 1760 * tp.pitch * t) * Math.exp(-t / 0.009) * 0.2;
      mono[start + i] += val * attack * tp.amp;
    }
  }

  const warm = biquadFilter(mono, "lowpass", 3200, 0.707);
  return normalizeMonoToStereo(warm, -3.8);
}

function main() {
  const ffmpegCmd = findFfmpeg();
  const sfxDir = path.resolve(process.cwd(), "public", "audio", "sfx");

  const items = [
    { name: "sfx_clap_soft.mp3", build: buildSoftClap },
    { name: "sfx_footstep_soft.mp3", build: buildSoftFootstep },
    { name: "sfx_bell_gentle.mp3", build: buildGentleBell },
    { name: "sfx_wood_tap_soft.mp3", build: buildSoftWoodTap },
    { name: "sfx_clock_tick_soft.mp3", build: buildSoftClockTick },
  ];

  for (const item of items) {
    const stereo = item.build();
    const outPath = path.join(sfxDir, item.name);
    encodeMp3(ffmpegCmd, stereo, outPath);
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    const dur = (stereo.length / (CHANNELS * SAMPLE_RATE)).toFixed(2);
    console.log(`[OK] public/audio/sfx/${item.name} (${dur}s, ${kb} KB)`);
  }
}

main();
