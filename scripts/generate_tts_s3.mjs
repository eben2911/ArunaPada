#!/usr/bin/env node
/**
 * scripts/generate_tts_s3.mjs
 *
 * Generator TTS otomatis untuk seluruh 5 episode Aruna Pada Season 3
 * menggunakan SDK resmi Google GenAI (`@google/genai`) dengan:
 * - Suara Mila konsisten Season 1 & 2 (`Sulafat`, tempo pelan low-stimulation)
 * - Auto-rotasi API key dari `GEMINI_API_KEYS` di `.env` saat 429 / kuota habis
 * - Resume otomatis (melewati file WAV asli yang sudah valid & non-silent)
 * - Menyimpan WAV mentah ke `cache/tts/s3/` (di luar Git agar repo tetap ringan!)
 * - Memperbarui durasi aktual & status VO secara inkremental di `src/data/season3/`
 *
 * Pemakaian:
 *   node scripts/generate_tts_s3.mjs --delay-ms 2500
 *   node scripts/generate_tts_s3.mjs s3e1 s3e2 --delay-ms 2500
 */

import "dotenv/config";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const EPISODE_SLUGS = ["s3e1", "s3e2", "s3e3", "s3e4", "s3e5"];
const DEFAULT_VOICE = process.env.GEMINI_TTS_VOICE || "Sulafat";
const TTS_MODELS = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"];
const BASE_MILA_STYLE =
  "Warm, gentle, friendly Indonesian female preschool host speaking with very clear articulation, calm low-stimulation energy, and a slightly slower pace suitable for toddlers under 4 years old";

function findFfprobe() {
  if (process.env.FFPROBE_PATH && fs.existsSync(process.env.FFPROBE_PATH)) {
    return process.env.FFPROBE_PATH;
  }
  const probe = spawnSync("ffprobe", ["-version"], { stdio: "ignore" });
  if (!probe.error && probe.status === 0) {
    return "ffprobe";
  }
  const ext = process.platform === "win32" ? ".exe" : "";
  const remotionDir = path.resolve(process.cwd(), "node_modules", "@remotion");
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (entry.startsWith("compositor-")) {
        const candidate = path.join(remotionDir, entry, `ffprobe${ext}`);
        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }
    }
  }
  throw new Error("Binary ffprobe tidak ditemukan di PATH maupun node_modules/@remotion.");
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
  return Number.isFinite(dur) && dur > 0 ? Math.round(dur * 1000) / 1000 : 0;
}

function isValidNonSilentAudio(ffprobeCmd, absPath) {
  if (!fs.existsSync(absPath)) return false;
  const stat = fs.statSync(absPath);
  if (stat.size < 4096) return false;

  const dur = probeDurationSec(ffprobeCmd, absPath);
  if (dur < 0.35) return false;

  if (absPath.toLowerCase().endsWith(".wav")) {
    const buf = fs.readFileSync(absPath);
    if (buf.length <= 44 || buf.toString("ascii", 0, 4) !== "RIFF") {
      return false;
    }
    let peak = 0;
    const step = Math.max(2, Math.floor((buf.length - 44) / 2000) * 2);
    for (let i = 44; i + 1 < buf.length; i += step) {
      const sample = Math.abs(buf.readInt16LE(i));
      if (sample > peak) peak = sample;
      if (peak > 120) return true;
    }
    return peak > 120;
  }
  return true;
}

function loadApiKeysFromEnv() {
  const rawList = [];
  if (process.env.GEMINI_API_KEYS) {
    rawList.push(...process.env.GEMINI_API_KEYS.split(/[\s,;]+/));
  }
  if (process.env.GEMINI_API_KEY) {
    rawList.push(process.env.GEMINI_API_KEY);
  }
  const unique = [];
  const seen = new Set();
  for (const item of rawList) {
    const trimmed = item.trim();
    if (
      !trimmed ||
      trimmed === "isi_api_key_google_ai_studio_anda" ||
      /^key_\d+$/i.test(trimmed)
    ) {
      continue;
    }
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      unique.push(trimmed);
    }
  }
  return unique;
}

function parseArgs(argv) {
  let delayMs = 2500;
  let dryRun = false;
  let force = false;
  const slugs = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--delay-ms") {
      delayMs = Number.parseInt(argv[++i] ?? "2500", 10);
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--force") {
      force = true;
    } else if (!arg.startsWith("-")) {
      slugs.push(arg.toLowerCase());
    }
  }

  return {
    delayMs: Number.isFinite(delayMs) && delayMs >= 0 ? delayMs : 2500,
    dryRun,
    force,
    targets: slugs.length > 0 ? slugs : EPISODE_SLUGS,
  };
}

function classifyError(err) {
  const msg = err instanceof Error ? err.message : String(err);
  const isRateOrQuota =
    /429|RESOURCE_EXHAUSTED|rate limit|quota|exceeded|limit:|token/i.test(msg);

  const retrySecMatch = msg.match(/retry in\s+(\d+)s\b/i);
  const isPerMinute =
    isRateOrQuota &&
    (/per minute|RPM/i.test(msg) ||
      (retrySecMatch !== null &&
        !/per day|RPD|h\d+m/i.test(msg) &&
        Number.parseInt(retrySecMatch[1], 10) <= 65));

  const isTransientNet =
    !isRateOrQuota &&
    /fetch failed|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up|500|502|503|504/i.test(
      msg,
    );

  return {
    msg,
    isRateOrQuota,
    isPerMinute,
    retrySec: retrySecMatch ? Number.parseInt(retrySecMatch[1], 10) : 15,
    isTransientNet,
  };
}

function buildStyle(styleHint) {
  if (!styleHint || !styleHint.trim()) return BASE_MILA_STYLE;
  return `${BASE_MILA_STYLE}. Delivery note: ${styleHint.trim()}`;
}

async function synthesizeOnce({ client, model, voice, text, style }) {
  const interaction = await client.interactions.create({
    model,
    input: [
      {
        type: "user_input",
        content: [
          {
            type: "text",
            text,
            annotations: [
              {
                type: "speech_metadata",
                style,
              },
            ],
          },
        ],
      },
    ],
    response_format: {
      type: "audio",
      mime_type: "audio/wav",
    },
    generation_config: {
      speech_config: [{ voice }],
    },
  });

  const audioBase64 = interaction.output_audio?.data;
  if (!audioBase64) {
    throw new Error(
      `API tidak mengembalikan audio (status: ${interaction.status ?? "unknown"})`,
    );
  }
  return Buffer.from(audioBase64, "base64");
}

function saveManifest(slug, manifest) {
  const srcPath = path.resolve(
    process.cwd(),
    "src",
    "data",
    "season3",
    slug,
    "audio_manifest.json",
  );
  const doneCount = manifest.segments.filter(
    (s) => s.actualDurationSec !== null && s.actualDurationSec > 0,
  ).length;
  manifest.realVoCount = doneCount;
  manifest.placeholderVoCount = manifest.segments.length - doneCount;
  manifest.hasFinalTts = doneCount === manifest.segments.length;
  fs.writeFileSync(srcPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf-8");
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const ffprobeCmd = findFfprobe();
  const apiKeys = loadApiKeysFromEnv();

  console.log(`[TTS-S3] Target episode : ${opts.targets.join(", ")}`);
  console.log(`[TTS-S3] Voice preset   : ${DEFAULT_VOICE} (konsisten Season 1 & 2)`);
  console.log(`[TTS-S3] Jumlah API key : ${apiKeys.length} key di .env`);
  console.log(`[TTS-S3] Output cache   : cache/tts/s3/ (diabaikan oleh Git)`);
  console.log(`[TTS-S3] Cooldown       : ${opts.delayMs} ms`);

  if (!opts.dryRun && apiKeys.length === 0) {
    throw new Error(
      "Tidak ada API key ditemukan di GEMINI_API_KEYS atau GEMINI_API_KEY pada .env!",
    );
  }

  const slots = [];
  apiKeys.forEach((key, keyIdx) => {
    const client = new GoogleGenAI({
      apiKey: key,
      httpOptions: { apiVersion: "v1beta" },
    });
    for (const model of TTS_MODELS) {
      slots.push({
        label: `Key#${keyIdx + 1}/${model}`,
        client,
        model,
      });
    }
  });

  let activeSlotIdx = 0;
  let totalGenerated = 0;
  let totalSkipped = 0;
  let totalSegments = 0;
  let stoppedSegmentId = null;
  let stoppedReason = null;

  for (const slug of opts.targets) {
    const srcManifestPath = path.resolve(
      process.cwd(),
      "src",
      "data",
      "season3",
      slug,
      "audio_manifest.json",
    );
    const manifest = JSON.parse(fs.readFileSync(srcManifestPath, "utf-8"));
    const voice = manifest.voice || DEFAULT_VOICE;

    console.log(`\n=== ${manifest.episodeId} (${manifest.segments.length} segmen) ===`);

    for (const seg of manifest.segments) {
      totalSegments++;
      const outAbs = path.resolve(process.cwd(), seg.ttsCachePath);

      if (!opts.force && isValidNonSilentAudio(ffprobeCmd, outAbs)) {
        const dur = probeDurationSec(ffprobeCmd, outAbs);
        seg.actualDurationSec = dur;
        totalSkipped++;
        console.log(`  [SKIP] ${seg.id} (${dur.toFixed(2)}s — file valid sudah ada)`);
        continue;
      }

      if (opts.dryRun) {
        console.log(`  [PLAN] ${seg.id} -> ${seg.ttsCachePath} | "${seg.text}"`);
        continue;
      }

      fs.mkdirSync(path.dirname(outAbs), { recursive: true });

      let wavBuffer = null;
      while (activeSlotIdx < slots.length && !wavBuffer) {
        const slot = slots[activeSlotIdx];
        let netAttempt = 0;
        let rpmRetries = 0;

        while (!wavBuffer) {
          try {
            process.stdout.write(`  [GEN ] ${seg.id} (${slot.label})... `);
            wavBuffer = await synthesizeOnce({
              client: slot.client,
              model: slot.model,
              voice,
              text: seg.text,
              style: buildStyle(seg.styleHint),
            });
          } catch (err) {
            const info = classifyError(err);

            if (info.isTransientNet && netAttempt < 3) {
              netAttempt++;
              const waitMs = 4000 * netAttempt;
              console.log(`jaringan sementara, retry ${netAttempt}/3 (${waitMs / 1000}s)...`);
              await new Promise((r) => setTimeout(r, waitMs));
              continue;
            }

            if (info.isPerMinute && rpmRetries < 2) {
              rpmRetries++;
              const waitMs = Math.max(info.retrySec + 2, 12) * 1000;
              console.log(`RPM cooldown ${waitMs / 1000}s...`);
              await new Promise((r) => setTimeout(r, waitMs));
              continue;
            }

            if (info.isRateOrQuota) {
              console.log(`kuota habis -> rotasi slot berikutnya`);
              activeSlotIdx++;
              break;
            }

            console.log(`error (${info.msg.slice(0, 90)}) -> rotasi slot`);
            activeSlotIdx++;
            break;
          }
        }
      }

      if (!wavBuffer) {
        stoppedSegmentId = seg.id;
        stoppedReason =
          "Seluruh API key & kuota model TTS pada GEMINI_API_KEYS telah habis (429 / kuota tercapai).";
        saveManifest(slug, manifest);
        break;
      }

      fs.writeFileSync(outAbs, wavBuffer);
      const dur = probeDurationSec(ffprobeCmd, outAbs);
      seg.actualDurationSec = dur;
      totalGenerated++;
      console.log(`OK (${dur.toFixed(2)}s)`);

      saveManifest(slug, manifest);

      if (opts.delayMs > 0) {
        await new Promise((r) => setTimeout(r, opts.delayMs));
      }
    }

    if (!opts.dryRun) {
      saveManifest(slug, manifest);
    }

    if (stoppedSegmentId) {
      break;
    }
  }

  console.log("\n========================================");
  console.log(`[TTS-S3] Total segmen terisi   : ${totalGenerated + totalSkipped}/${totalSegments}`);
  console.log(`[TTS-S3] Baru dibuat           : ${totalGenerated}`);
  console.log(`[TTS-S3] Dilewati (resume)     : ${totalSkipped}`);
  if (stoppedSegmentId) {
    console.log(`[TTS-S3] BERHENTI DI SEGMEN    : ${stoppedSegmentId}`);
    console.log(`[TTS-S3] Alasan                : ${stoppedReason}`);
    process.exitCode = 2;
  } else {
    console.log("[TTS-S3] STATUS                : 100% LENGKAP!");
  }
  console.log("========================================");
}

main().catch((err) => {
  console.error(`\n[ERROR] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
