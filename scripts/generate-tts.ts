import "dotenv/config";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { probeMediaDuration, resolveMediaBinary } from "./ffmpeg-bin";
import type {
  AudioManifest,
  AudioManifestItem,
} from "../src/design/audioConfig";

type ScriptLine = {
  id: string;
  text: string;
  styleHint?: string;
};

type ScriptFileObject = {
  episode?: string;
  outputDir?: string;
  voice?: string;
  model?: string;
  lines: ScriptLine[];
};

const DEFAULT_MODEL = process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts";
const DEFAULT_VOICE = process.env.GEMINI_TTS_VOICE || "Sulafat";
const DEFAULT_FPS = 30;
const BASE_MILA_STYLE =
  "Warm, gentle, friendly Indonesian female preschool host speaking with very clear articulation, calm low-stimulation energy, and a slightly slower pace suitable for toddlers under 4 years old";

function printHelp(): void {
  console.log(`
Generator TTS Narator Mila (Google GenAI SDK - gemini-3.8-flash-tts)

Pemakaian:
  npx tsx scripts/generate-tts.ts <naskah.json> [opsi]

Opsi:
  --out <dir>         Folder output audio (default: outputDir di JSON atau public/audio/tts/<nama-file>)
  --voice <nama>      Nama voice Gemini TTS (default: ${DEFAULT_VOICE}; opsi lembut: Sulafat, Vindemiatrix, Leda, Achernar)
  --model <model>     Model TTS (default: ${DEFAULT_MODEL})
  --format <wav|mp3>  Format file output (default: wav)
  --fps <angka>       FPS Remotion untuk konversi frame (default: ${DEFAULT_FPS})
  --delay-ms <ms>     Jeda antar request API agar aman di Free Tier (default: 0, disarankan 4000)
  --force             Timpa ulang file audio yang sudah ada
  --dry-run           Validasi naskah & tampilkan rencana tanpa memanggil API Gemini
  --help, -h          Tampilkan bantuan ini

Contoh:
  npx tsx scripts/generate-tts.ts scripts/test-tts.json
  npx tsx scripts/generate-tts.ts scripts/test-tts.json --format mp3 --voice Vindemiatrix
`);
}

type CliOptions = {
  inputPath: string;
  outDir?: string;
  voice?: string;
  model?: string;
  format: "wav" | "mp3";
  fps: number;
  delayMs: number;
  force: boolean;
  dryRun: boolean;
};

function parseArgs(argv: string[]): CliOptions | null {
  if (argv.length === 0 || argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return null;
  }

  let inputPath = "";
  let outDir: string | undefined;
  let voice: string | undefined;
  let model: string | undefined;
  let format: "wav" | "mp3" = "wav";
  let fps = DEFAULT_FPS;
  let delayMs = 0;
  let force = false;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out") {
      outDir = argv[++i];
    } else if (arg === "--voice") {
      voice = argv[++i];
    } else if (arg === "--model") {
      model = argv[++i];
    } else if (arg === "--format") {
      const val = argv[++i]?.toLowerCase();
      if (val !== "wav" && val !== "mp3") {
        throw new Error(`Format tidak didukung: "${val}". Gunakan "wav" atau "mp3".`);
      }
      format = val;
    } else if (arg === "--fps") {
      const parsed = Number.parseInt(argv[++i] ?? "", 10);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error("Nilai --fps harus berupa angka bulat positif.");
      }
      fps = parsed;
    } else if (arg === "--delay-ms") {
      const parsed = Number.parseInt(argv[++i] ?? "", 10);
      if (!Number.isFinite(parsed) || parsed < 0) {
        throw new Error("Nilai --delay-ms harus berupa angka bulat >= 0.");
      }
      delayMs = parsed;
    } else if (arg === "--force") {
      force = true;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg.startsWith("-")) {
      throw new Error(`Opsi tidak dikenal: ${arg}`);
    } else if (!inputPath) {
      inputPath = arg;
    }
  }

  if (!inputPath) {
    throw new Error("Harap sertakan path file JSON naskah, misal: scripts/test-tts.json");
  }

  return { inputPath, outDir, voice, model, format, fps, delayMs, force, dryRun };
}

function loadScriptFile(inputPath: string): {
  lines: ScriptLine[];
  meta: Omit<ScriptFileObject, "lines">;
} {
  const absPath = path.resolve(process.cwd(), inputPath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`File naskah tidak ditemukan: ${absPath}`);
  }

  const raw = JSON.parse(fs.readFileSync(absPath, "utf-8")) as
    | ScriptLine[]
    | ScriptFileObject;

  const lines = Array.isArray(raw) ? raw : raw.lines;
  const meta: Omit<ScriptFileObject, "lines"> = Array.isArray(raw)
    ? {}
    : {
        episode: raw.episode,
        outputDir: raw.outputDir,
        voice: raw.voice,
        model: raw.model,
      };

  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error("File JSON naskah harus berisi minimal 1 baris dialog.");
  }

  const seenIds = new Set<string>();
  for (const [index, line] of lines.entries()) {
    if (!line.id || typeof line.id !== "string") {
      throw new Error(`Baris ke-${index + 1} tidak memiliki field "id" yang valid.`);
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(line.id)) {
      throw new Error(
        `ID "${line.id}" tidak valid. Gunakan hanya huruf, angka, tanda hubung (-), atau garis bawah (_).`,
      );
    }
    if (seenIds.has(line.id)) {
      throw new Error(`ID duplikat ditemukan pada naskah: "${line.id}"`);
    }
    seenIds.add(line.id);

    if (!line.text || typeof line.text !== "string" || !line.text.trim()) {
      throw new Error(`Baris "${line.id}" tidak memiliki teks dialog.`);
    }
  }

  return { lines, meta };
}

function buildStyleInstruction(styleHint?: string): string {
  if (!styleHint || !styleHint.trim()) {
    return BASE_MILA_STYLE;
  }
  return `${BASE_MILA_STYLE}. Delivery note: ${styleHint.trim()}`;
}

function toPublicPath(absFilePath: string): string {
  const publicDir = path.resolve(process.cwd(), "public");
  const rel = path.relative(publicDir, absFilePath);
  return rel.split(path.sep).join("/");
}

function convertWavBufferToMp3(wavBuffer: Buffer, mp3OutputPath: string): void {
  const { command: ffmpegCmd } = resolveMediaBinary("ffmpeg");
  const tmpWav = `${mp3OutputPath}.tmp.wav`;
  fs.writeFileSync(tmpWav, wavBuffer);
  try {
    execFileSync(
      ffmpegCmd,
      [
        "-y",
        "-i",
        tmpWav,
        "-codec:a",
        "libmp3lame",
        "-b:a",
        "192k",
        "-ar",
        "44100",
        mp3OutputPath,
      ],
      { stdio: "pipe" },
    );
  } finally {
    if (fs.existsSync(tmpWav)) {
      fs.unlinkSync(tmpWav);
    }
  }
}

function isTransientNetworkError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    /fetch failed|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up|500|502|503|504/i.test(
      msg,
    ) && !/429|rate limit/i.test(msg)
  );
}

async function synthesizeLine(params: {
  client: GoogleGenAI;
  model: string;
  voice: string;
  text: string;
  style: string;
}): Promise<Buffer> {
  const maxAttempts = 4;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await params.client.interactions.create({
        model: params.model,
        input: [
          {
            type: "user_input",
            content: [
              {
                type: "text",
                text: params.text,
                annotations: [
                  {
                    type: "speech_metadata",
                    style: params.style,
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
          speech_config: [{ voice: params.voice }],
        },
      });

      const audioBase64 = interaction.output_audio?.data;
      if (!audioBase64) {
        throw new Error(
          `API tidak mengembalikan data audio (status interaction: ${interaction.status ?? "unknown"}).`,
        );
      }

      return Buffer.from(audioBase64, "base64");
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isTransientNetworkError(err)) {
        const waitMs = 4000 * attempt;
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(
          `   [RETRY ${attempt}/${maxAttempts - 1}] Gangguan jaringan sementara (${msg}), mencoba lagi dalam ${waitMs / 1000} dtk...`,
        );
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (!options) {
    return;
  }

  const { lines, meta } = loadScriptFile(options.inputPath);
  const model = options.model || meta.model || DEFAULT_MODEL;
  const voice = options.voice || meta.voice || DEFAULT_VOICE;
  const scriptBaseName = path.basename(
    options.inputPath,
    path.extname(options.inputPath),
  );
  const outDirRel =
    options.outDir ||
    meta.outputDir ||
    path.join("public", "audio", "tts", scriptBaseName);
  const outDirAbs = path.resolve(process.cwd(), outDirRel);

  const ffprobeInfo = resolveMediaBinary("ffprobe");
  console.log(`[TTS] Naskah      : ${options.inputPath} (${lines.length} baris)`);
  console.log(`[TTS] Model/Voice : ${model} / ${voice}`);
  console.log(`[TTS] Output Dir  : ${outDirRel} (.${options.format}, ${options.fps} fps)`);
  console.log(`[TTS] ffprobe     : ${ffprobeInfo.command} (${ffprobeInfo.source})`);

  if (options.dryRun) {
    console.log("\n[DRY-RUN] Validasi berhasil! Rencana generate:");
    for (const line of lines) {
      console.log(
        `  - ${line.id}.${options.format} | "${line.text}" | style: ${buildStyleInstruction(line.styleHint)}`,
      );
    }
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "isi_api_key_google_ai_studio_anda") {
    throw new Error(
      "GEMINI_API_KEY belum diisi!\n" +
        'Salin ".env.example" menjadi ".env", lalu isi GEMINI_API_KEY dengan API key dari Google AI Studio.',
    );
  }

  fs.mkdirSync(outDirAbs, { recursive: true });

  const client = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta" },
  });

  const manifestItems: AudioManifestItem[] = [];
  const manifestPath = path.join(outDirAbs, "audio-manifest.json");

  const saveManifest = () => {
    if (manifestItems.length === 0) {
      return;
    }
    const totalDurationInSeconds =
      Math.round(
        manifestItems.reduce((sum, item) => sum + item.durationInSeconds, 0) *
          1000,
      ) / 1000;
    const totalDurationInFrames = manifestItems.reduce(
      (sum, item) => sum + item.durationInFrames,
      0,
    );

    const manifest: AudioManifest = {
      generatedAt: new Date().toISOString(),
      model,
      voice,
      fps: options.fps,
      format: options.format,
      totalDurationInSeconds,
      totalDurationInFrames,
      items: manifestItems,
    };

    fs.writeFileSync(
      manifestPath,
      `${JSON.stringify(manifest, null, 2)}\n`,
      "utf-8",
    );
  };

  try {
    for (const [idx, line] of lines.entries()) {
      const fileName = `${line.id}.${options.format}`;
      const filePathAbs = path.join(outDirAbs, fileName);
      const style = buildStyleInstruction(line.styleHint);

      if (fs.existsSync(filePathAbs) && !options.force) {
        console.log(
          `[${idx + 1}/${lines.length}] Melewati "${fileName}" (sudah ada; pakai --force untuk timpa ulang)`,
        );
      } else {
        console.log(`[${idx + 1}/${lines.length}] Membuat "${fileName}"...`);
        const wavBuffer = await synthesizeLine({
          client,
          model,
          voice,
          text: line.text,
          style,
        });

        if (options.format === "mp3") {
          convertWavBufferToMp3(wavBuffer, filePathAbs);
        } else {
          fs.writeFileSync(filePathAbs, wavBuffer);
        }

        if (options.delayMs > 0 && idx < lines.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, options.delayMs));
        }
      }

      const durationInSeconds = probeMediaDuration(filePathAbs);
      const durationInFrames = Math.ceil(durationInSeconds * options.fps);

      console.log(
        `   -> Tersimpan: ${durationInSeconds.toFixed(3)} detik (${durationInFrames} frame @ ${options.fps} fps)`,
      );

      manifestItems.push({
        id: line.id,
        file: fileName,
        publicPath: toPublicPath(filePathAbs),
        text: line.text,
        styleHint: line.styleHint,
        durationInSeconds,
        durationInFrames,
      });

      saveManifest();
    }
  } finally {
    saveManifest();
  }

  const totalDurationInSeconds =
    Math.round(
      manifestItems.reduce((sum, item) => sum + item.durationInSeconds, 0) *
        1000,
    ) / 1000;
  const totalDurationInFrames = manifestItems.reduce(
    (sum, item) => sum + item.durationInFrames,
    0,
  );

  console.log(
    `\n[SELESAI] Manifest tersimpan di: ${path.relative(process.cwd(), manifestPath)}`,
  );
  console.log(
    `Total durasi dialog: ${totalDurationInSeconds.toFixed(3)} detik (${totalDurationInFrames} frame @ ${options.fps} fps)`,
  );
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`\n[ERROR] ${message}`);
  process.exit(1);
});
