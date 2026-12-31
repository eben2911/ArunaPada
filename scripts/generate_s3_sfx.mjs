#!/usr/bin/env node
/**
 * scripts/generate_s3_sfx.mjs
 *
 * Menghasilkan seluruh 16 efek suara khusus Season 3 (ramah telinga balita,
 * lembut, low-stimulation, tanpa bunyi kaget/nyaring) ke `public/audio/sfx/s3/`:
 * - Ep 1: sfx_car_horn_soft, sfx_bike_bell_soft, sfx_train_toot_soft, sfx_plane_whoosh_soft
 * - Ep 2: sfx_traffic_chime_soft, sfx_crosswalk_step_soft
 * - Ep 3: sfx_uniform_sparkle_soft, sfx_badge_chime_soft
 * - Ep 4: sfx_park_bird_soft, sfx_page_turn_soft, sfx_shop_bell_soft
 * - Ep 5: sfx_breeze_soft, sfx_river_trickle_soft, sfx_waterfall_soft, sfx_lake_ripple_soft, sfx_ocean_wave_soft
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
  if (!probe.error && probe.status === 0) return "ffmpeg";

  const ext = process.platform === "win32" ? ".exe" : "";
  const remotionDir = path.resolve(process.cwd(), "node_modules", "@remotion");
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (entry.startsWith("compositor-")) {
        const candidate = path.join(remotionDir, entry, `ffmpeg${ext}`);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error("Binary ffmpeg tidak ditemukan.");
}

function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

function pinkNoise(len, seed) {
  const rng = createRng(seed);
  const out = new Float32Array(len);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = rng() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return out;
}

function normalizeStereo(mono, targetPeakDb = -4.5) {
  let maxAbs = 0;
  for (let i = 0; i < mono.length; i++) {
    const a = Math.abs(mono[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const targetPeak = Math.pow(10, targetPeakDb / 20);
  const gain = maxAbs > 1e-6 ? targetPeak / maxAbs : 1;
  const edge = Math.round(0.012 * SAMPLE_RATE);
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
    `aruna-s3sfx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.wav`,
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
    if (res.status !== 0) throw new Error(`FFmpeg encode gagal: ${res.stderr}`);
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
}

function smoothGate(t, dur, attack = 0.025, release = 0.045) {
  if (t < 0 || t > dur) return 0;
  let g = 1;
  if (t < attack) g *= Math.sin((t / attack) * (Math.PI / 2));
  if (t > dur - release) g *= Math.sin(((dur - t) / release) * (Math.PI / 2));
  return Math.max(0, g);
}

// =========================================================================
// EPISODE 1 — KENDARAAN
// =========================================================================
function buildCarHornSoft() {
  const dur = 1.05;
  const mono = new Float32Array(Math.round(dur * SAMPLE_RATE));
  const beeps = [
    { t0: 0.05, len: 0.24 },
    { t0: 0.42, len: 0.30 },
  ];
  for (const b of beeps) {
    const start = Math.round(b.t0 * SAMPLE_RATE);
    const lenF = Math.round(b.len * SAMPLE_RATE);
    for (let i = 0; i < lenF && start + i < mono.length; i++) {
      const t = i / SAMPLE_RATE;
      const env = smoothGate(t, b.len, 0.02, 0.04);
      // Harmoni klakson ramah F4 (349 Hz) + A4 (440 Hz) lembut
      const s =
        Math.sin(2 * Math.PI * 349.2 * t) * 0.65 +
        Math.sin(2 * Math.PI * 440.0 * t) * 0.55 +
        Math.sin(2 * Math.PI * 698.4 * t) * 0.22 +
        Math.sin(2 * Math.PI * 880.0 * t) * 0.14;
      mono[start + i] += s * env;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 1800, 0.707), -4.5);
}

function buildBikeBellSoft() {
  const dur = 1.35;
  const mono = new Float32Array(Math.round(dur * SAMPLE_RATE));
  const rings = [0.04, 0.36];
  for (const t0 of rings) {
    const start = Math.round(t0 * SAMPLE_RATE);
    for (let i = 0; i < mono.length - start; i++) {
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.004);
      const val =
        Math.sin(2 * Math.PI * 1568 * t) * Math.exp(-t / 0.32) * 0.85 +
        Math.sin(2 * Math.PI * 1576 * t) * Math.exp(-t / 0.28) * 0.35 +
        Math.sin(2 * Math.PI * 3136 * t) * Math.exp(-t / 0.16) * 0.22 +
        Math.sin(2 * Math.PI * 4260 * t) * Math.exp(-t / 0.08) * 0.08;
      mono[start + i] += val * attack;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 4600, 0.707), -4.5);
}

function buildTrainTootSoft() {
  const dur = 1.55;
  const mono = new Float32Array(Math.round(dur * SAMPLE_RATE));
  const air = pinkNoise(mono.length, 30103);
  const toots = [
    { t0: 0.06, len: 0.44 },
    { t0: 0.68, len: 0.68 },
  ];
  for (const tt of toots) {
    const start = Math.round(tt.t0 * SAMPLE_RATE);
    const lenF = Math.round(tt.len * SAMPLE_RATE);
    for (let i = 0; i < lenF && start + i < mono.length; i++) {
      const t = i / SAMPLE_RATE;
      const env = smoothGate(t, tt.len, 0.05, 0.09);
      const vib = 1 + 0.005 * Math.sin(2 * Math.PI * 4.5 * t);
      // Peluit kayu hangat akor G4 + B4 + D5
      const whistle =
        Math.sin(2 * Math.PI * 392 * vib * t) * 0.55 +
        Math.sin(2 * Math.PI * 493.9 * vib * t) * 0.45 +
        Math.sin(2 * Math.PI * 587.3 * vib * t) * 0.40 +
        Math.sin(2 * Math.PI * 784 * t) * 0.12;
      mono[start + i] += (whistle + air[start + i] * 0.18) * env;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 1900, 0.707), -4.5);
}

function buildPlaneWhooshSoft() {
  const dur = 2.2;
  const len = Math.round(dur * SAMPLE_RATE);
  const noise = pinkNoise(len, 30104);
  const lowBed = biquadFilter(noise, "lowpass", 420, 0.707);
  const midAir = biquadFilter(noise, "bandpass", 680, 1.1);
  const mono = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const swell = Math.pow(Math.sin(u * Math.PI), 1.6);
    mono[i] = (lowBed[i] * 0.85 + midAir[i] * 0.45) * swell;
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 1300, 0.707), -5.2);
}

// =========================================================================
// EPISODE 2 — LAMPU LALU LINTAS & ZEBRA CROSS
// =========================================================================
function buildTrafficChimeSoft() {
  const dur = 1.05;
  const mono = new Float32Array(Math.round(dur * SAMPLE_RATE));
  const notes = [
    { t0: 0.04, hz: 783.99, amp: 0.85 }, // G5
    { t0: 0.24, hz: 1046.5, amp: 1.0 },  // C6
  ];
  for (const n of notes) {
    const start = Math.round(n.t0 * SAMPLE_RATE);
    for (let i = 0; i < mono.length - start; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.006) * Math.exp(-t / 0.34);
      const val =
        Math.sin(2 * Math.PI * n.hz * t) * 0.85 +
        Math.sin(2 * Math.PI * n.hz * 2 * t) * 0.2 * Math.exp(-t / 0.14);
      mono[start + i] += val * env * n.amp;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 3600, 0.707), -4.5);
}

function buildCrosswalkStepSoft() {
  const dur = 2.1;
  const len = Math.round(dur * SAMPLE_RATE);
  const mono = new Float32Array(len);
  const rng = createRng(30202);
  const steps = [0.08, 0.56, 1.04, 1.52];
  for (const t0 of steps) {
    const start = Math.round(t0 * SAMPLE_RATE);
    const stepLen = Math.round(0.18 * SAMPLE_RATE);
    let phase = 0;
    for (let i = 0; i < stepLen && start + i < len; i++) {
      const t = i / SAMPLE_RATE;
      const freq = 96 + 68 * Math.exp(-t / 0.025);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const env = Math.min(1, t / 0.007) * Math.exp(-t / 0.042);
      const grit = (rng() * 2 - 1) * Math.exp(-t / 0.022) * 0.22;
      mono[start + i] += (Math.sin(phase) + grit) * env;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 1100, 0.707), -4.2);
}

// =========================================================================
// EPISODE 3 — PEKERJAAN DARI SERAGAM
// =========================================================================
function buildUniformSparkleSoft() {
  const dur = 1.45;
  const mono = new Float32Array(Math.round(dur * SAMPLE_RATE));
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((hz, idx) => {
    const start = Math.round((0.04 + idx * 0.11) * SAMPLE_RATE);
    for (let i = 0; i < mono.length - start; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.005) * Math.exp(-t / 0.38);
      const val =
        Math.sin(2 * Math.PI * hz * t) * 0.8 +
        Math.sin(2 * Math.PI * hz * 2 * t) * 0.24 * Math.exp(-t / 0.16);
      mono[start + i] += val * env;
    }
  });
  return normalizeStereo(biquadFilter(mono, "lowpass", 4200, 0.707), -4.5);
}

function buildBadgeChimeSoft() {
  const dur = 1.25;
  const mono = new Float32Array(Math.round(dur * SAMPLE_RATE));
  const notes = [
    { t0: 0.04, hz: 659.25 }, // E5
    { t0: 0.20, hz: 783.99 }, // G5
    { t0: 0.36, hz: 987.77 }, // B5
  ];
  for (const n of notes) {
    const start = Math.round(n.t0 * SAMPLE_RATE);
    for (let i = 0; i < mono.length - start; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.006) * Math.exp(-t / 0.36);
      mono[start + i] +=
        (Math.sin(2 * Math.PI * n.hz * t) * 0.85 +
          Math.sin(2 * Math.PI * n.hz * 3 * t) * 0.1 * Math.exp(-t / 0.09)) *
        env;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 3600, 0.707), -4.5);
}

// =========================================================================
// EPISODE 4 — TEMPAT UMUM
// =========================================================================
function buildParkBirdSoft() {
  const dur = 1.65;
  const mono = new Float32Array(Math.round(dur * SAMPLE_RATE));
  const chirps = [
    { t0: 0.08, len: 0.22, f0: 1720, f1: 2320 },
    { t0: 0.38, len: 0.18, f0: 2180, f1: 1840 },
    { t0: 0.92, len: 0.26, f0: 1800, f1: 2440 },
  ];
  for (const c of chirps) {
    const start = Math.round(c.t0 * SAMPLE_RATE);
    const lenF = Math.round(c.len * SAMPLE_RATE);
    let phase = 0;
    for (let i = 0; i < lenF && start + i < mono.length; i++) {
      const t = i / SAMPLE_RATE;
      const u = t / c.len;
      const freq = c.f0 + (c.f1 - c.f0) * Math.sin(u * Math.PI);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const env = Math.sin(u * Math.PI);
      mono[start + i] += Math.sin(phase) * env * 0.85;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 3200, 0.707), -5.5);
}

function buildPageTurnSoft() {
  const dur = 0.85;
  const len = Math.round(dur * SAMPLE_RATE);
  const raw = pinkNoise(len, 30402);
  const shaped = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env =
      Math.exp(-Math.pow((t - 0.26) / 0.12, 2)) * 0.85 +
      Math.exp(-Math.pow((t - 0.50) / 0.09, 2)) * 0.55;
    shaped[i] = raw[i] * env;
  }
  const paper = biquadFilter(shaped, "bandpass", 1450, 0.9);
  return normalizeStereo(biquadFilter(paper, "lowpass", 3200, 0.707), -5.0);
}

function buildShopBellSoft() {
  const dur = 1.45;
  const mono = new Float32Array(Math.round(dur * SAMPLE_RATE));
  const strikes = [
    { t0: 0.04, hz: 1174.66, amp: 1.0 }, // D6
    { t0: 0.26, hz: 1760.0, amp: 0.82 }, // A6
  ];
  for (const st of strikes) {
    const start = Math.round(st.t0 * SAMPLE_RATE);
    for (let i = 0; i < mono.length - start; i++) {
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.004);
      const val =
        Math.sin(2 * Math.PI * st.hz * t) * Math.exp(-t / 0.48) * 0.9 +
        Math.sin(2 * Math.PI * st.hz * 2.01 * t) * Math.exp(-t / 0.22) * 0.25 +
        Math.sin(2 * Math.PI * st.hz * 2.75 * t) * Math.exp(-t / 0.12) * 0.12;
      mono[start + i] += val * attack * st.amp;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 4800, 0.707), -4.5);
}

// =========================================================================
// EPISODE 5 — MENGENAL ALAM (5 SUARA ALAM TENANG)
// =========================================================================
function buildBreezeSoft() {
  const dur = 2.6;
  const len = Math.round(dur * SAMPLE_RATE);
  const raw = pinkNoise(len, 30501);
  const airy = biquadFilter(raw, "bandpass", 420, 0.85);
  const mono = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const swell = Math.pow(Math.sin(u * Math.PI), 1.4) * (0.78 + 0.22 * Math.sin(u * Math.PI * 3));
    mono[i] = airy[i] * swell;
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 1100, 0.707), -5.8);
}

function buildRiverTrickleSoft() {
  const dur = 2.5;
  const len = Math.round(dur * SAMPLE_RATE);
  const bed = biquadFilter(pinkNoise(len, 30502), "bandpass", 780, 0.9);
  const mono = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    mono[i] = bed[i] * Math.sin(u * Math.PI) * 0.45;
  }
  // Tambah tetes gemericik air lembut
  const rng = createRng(305029);
  for (let d = 0; d < 18; d++) {
    const t0 = 0.12 + rng() * 2.15;
    const f0 = 620 + rng() * 680;
    const start = Math.round(t0 * SAMPLE_RATE);
    const dLen = Math.round(0.08 * SAMPLE_RATE);
    let phase = 0;
    for (let i = 0; i < dLen && start + i < len; i++) {
      const t = i / SAMPLE_RATE;
      const freq = f0 * (1 + t * 4.5);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const env = Math.sin((t / 0.08) * Math.PI) * Math.exp(-t / 0.032);
      mono[start + i] += Math.sin(phase) * env * 0.34;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 2400, 0.707), -5.2);
}

function buildWaterfallSoft() {
  const dur = 2.6;
  const len = Math.round(dur * SAMPLE_RATE);
  const raw = pinkNoise(len, 30503);
  const body = biquadFilter(raw, "lowpass", 920, 0.707);
  const mist = biquadFilter(raw, "bandpass", 1550, 1.0);
  const mono = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const env = Math.pow(Math.sin(u * Math.PI), 0.9);
    mono[i] = (body[i] * 0.85 + mist[i] * 0.28) * env;
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 1800, 0.707), -5.5);
}

function buildLakeRippleSoft() {
  const dur = 2.3;
  const len = Math.round(dur * SAMPLE_RATE);
  const lap = biquadFilter(pinkNoise(len, 30504), "bandpass", 520, 1.1);
  const mono = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    mono[i] = lap[i] * Math.pow(Math.sin(u * Math.PI), 1.5) * 0.45;
  }
  // Dua riak air jernih lembut
  const drops = [
    { t0: 0.36, f0: 520 },
    { t0: 1.24, f0: 620 },
  ];
  for (const dp of drops) {
    const start = Math.round(dp.t0 * SAMPLE_RATE);
    const dLen = Math.round(0.22 * SAMPLE_RATE);
    let phase = 0;
    for (let i = 0; i < dLen && start + i < len; i++) {
      const t = i / SAMPLE_RATE;
      const freq = dp.f0 * (1 + t * 2.1);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const env = Math.min(1, t / 0.015) * Math.exp(-t / 0.068);
      mono[start + i] += Math.sin(phase) * env * 0.65;
    }
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 2000, 0.707), -5.5);
}

function buildOceanWaveSoft() {
  const dur = 2.9;
  const len = Math.round(dur * SAMPLE_RATE);
  const raw = pinkNoise(len, 30505);
  const deepSurf = biquadFilter(raw, "lowpass", 620, 0.707);
  const foam = biquadFilter(raw, "bandpass", 1180, 0.85);
  const mono = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    // Ombak datang pelan menuju puncak di u~0.45 lalu surut lembut
    const waveEnv = Math.sin(Math.pow(u, 0.82) * Math.PI);
    const foamEnv = Math.exp(-Math.pow((u - 0.50) / 0.20, 2));
    mono[i] = deepSurf[i] * waveEnv * 0.9 + foam[i] * foamEnv * 0.42;
  }
  return normalizeStereo(biquadFilter(mono, "lowpass", 1600, 0.707), -5.4);
}

function main() {
  const ffmpegCmd = findFfmpeg();
  const sfxDir = path.resolve(process.cwd(), "public", "audio", "sfx", "s3");
  fs.mkdirSync(sfxDir, { recursive: true });

  const items = [
    // Ep 1
    { name: "sfx_car_horn_soft.mp3", build: buildCarHornSoft },
    { name: "sfx_bike_bell_soft.mp3", build: buildBikeBellSoft },
    { name: "sfx_train_toot_soft.mp3", build: buildTrainTootSoft },
    { name: "sfx_plane_whoosh_soft.mp3", build: buildPlaneWhooshSoft },
    // Ep 2
    { name: "sfx_traffic_chime_soft.mp3", build: buildTrafficChimeSoft },
    { name: "sfx_crosswalk_step_soft.mp3", build: buildCrosswalkStepSoft },
    // Ep 3
    { name: "sfx_uniform_sparkle_soft.mp3", build: buildUniformSparkleSoft },
    { name: "sfx_badge_chime_soft.mp3", build: buildBadgeChimeSoft },
    // Ep 4
    { name: "sfx_park_bird_soft.mp3", build: buildParkBirdSoft },
    { name: "sfx_page_turn_soft.mp3", build: buildPageTurnSoft },
    { name: "sfx_shop_bell_soft.mp3", build: buildShopBellSoft },
    // Ep 5
    { name: "sfx_breeze_soft.mp3", build: buildBreezeSoft },
    { name: "sfx_river_trickle_soft.mp3", build: buildRiverTrickleSoft },
    { name: "sfx_waterfall_soft.mp3", build: buildWaterfallSoft },
    { name: "sfx_lake_ripple_soft.mp3", build: buildLakeRippleSoft },
    { name: "sfx_ocean_wave_soft.mp3", build: buildOceanWaveSoft },
  ];

  for (const item of items) {
    const stereo = item.build();
    const outPath = path.join(sfxDir, item.name);
    encodeMp3(ffmpegCmd, stereo, outPath);
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    const dur = (stereo.length / (CHANNELS * SAMPLE_RATE)).toFixed(2);
    console.log(`[OK] public/audio/sfx/s3/${item.name} (${dur}s, ${kb} KB)`);
  }
  console.log(`[SFX-S3] Selesai: ${items.length} file SFX ramah balita.`);
}

main();
