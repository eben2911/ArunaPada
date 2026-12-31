import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { AUDIO_LOUDNESS } from "../src/design/audioConfig";
import { probeMediaDuration, resolveMediaBinary } from "./ffmpeg-bin";

const AUDIO_EXTENSIONS = new Set([".wav", ".mp3", ".m4a", ".aac", ".ogg", ".flac"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".mkv", ".webm"]);

type LoudnormStats = {
  input_i: string;
  input_tp: string;
  input_lra: string;
  input_thresh: string;
  target_offset: string;
};

type CliOptions = {
  inputPath: string;
  outputPath?: string;
  inPlace: boolean;
  targetLufs: number;
  truePeakDb: number;
  lra: number;
};

function printHelp(): void {
  console.log(`
Normalisasi Loudness Audio / Video (Standar YouTube -14 LUFS, True Peak -1.5 dB)
Menggunakan FFmpeg two-pass loudnorm agar tidak ada lonjakan suara bagi balita.

Pemakaian:
  npx tsx scripts/normalize-audio.ts <file-atau-folder> [opsi]

Opsi:
  --out <path>          File atau folder tujuan output
  --inplace             Timpa file asli secara langsung (melalui file sementara aman)
  --target-lufs <num>   Target integrated loudness (default: ${AUDIO_LOUDNESS.targetLufs})
  --true-peak <num>     Target true peak dBTP (default: ${AUDIO_LOUDNESS.truePeakDb})
  --lra <num>           Target loudness range LU (default: ${AUDIO_LOUDNESS.loudnessRange})
  --help, -h            Tampilkan bantuan ini

Contoh:
  npx tsx scripts/normalize-audio.ts public/audio/bgm/bgm_playroom_gentle.mp3
  npx tsx scripts/normalize-audio.ts public/audio/sfx --inplace
  npx tsx scripts/normalize-audio.ts out/episode-1.mp4 --out out/episode-1-master.mp4
`);
}

function parseArgs(argv: string[]): CliOptions | null {
  if (argv.length === 0 || argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return null;
  }

  let inputPath = "";
  let outputPath: string | undefined;
  let inPlace = false;
  let targetLufs: number = AUDIO_LOUDNESS.targetLufs;
  let truePeakDb: number = AUDIO_LOUDNESS.truePeakDb;
  let lra: number = AUDIO_LOUDNESS.loudnessRange;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out") {
      outputPath = argv[++i];
    } else if (arg === "--inplace") {
      inPlace = true;
    } else if (arg === "--target-lufs") {
      targetLufs = Number.parseFloat(argv[++i] ?? "");
    } else if (arg === "--true-peak") {
      truePeakDb = Number.parseFloat(argv[++i] ?? "");
    } else if (arg === "--lra") {
      lra = Number.parseFloat(argv[++i] ?? "");
    } else if (arg.startsWith("-")) {
      throw new Error(`Opsi tidak dikenal: ${arg}`);
    } else if (!inputPath) {
      inputPath = arg;
    } else if (!outputPath) {
      outputPath = arg;
    }
  }

  if (!inputPath) {
    throw new Error("Harap sertakan path file audio/video atau folder input.");
  }
  if (!Number.isFinite(targetLufs) || !Number.isFinite(truePeakDb) || !Number.isFinite(lra)) {
    throw new Error("Nilai --target-lufs, --true-peak, dan --lra harus berupa angka valid.");
  }

  return { inputPath, outputPath, inPlace, targetLufs, truePeakDb, lra };
}

function runFfmpeg(ffmpegCmd: string, args: string[]): { stderr: string } {
  const res = spawnSync(ffmpegCmd, args, {
    encoding: "utf-8",
    maxBuffer: 20 * 1024 * 1024,
  });

  if (res.error) {
    throw res.error;
  }
  if (res.status !== 0) {
    throw new Error(`FFmpeg gagal (exit ${res.status}):\n${res.stderr}`);
  }
  return { stderr: res.stderr };
}

function measureLoudness(
  ffmpegCmd: string,
  inputFile: string,
  opts: Pick<CliOptions, "targetLufs" | "truePeakDb" | "lra">,
): LoudnormStats {
  const filter = `loudnorm=I=${opts.targetLufs}:TP=${opts.truePeakDb}:LRA=${opts.lra}:print_format=json`;
  const { stderr } = runFfmpeg(ffmpegCmd, [
    "-hide_banner",
    "-i",
    inputFile,
    "-vn",
    "-af",
    filter,
    "-f",
    "null",
    "-",
  ]);

  const jsonMatch = stderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`Gagal membaca statistik loudnorm dari FFmpeg untuk "${inputFile}".`);
  }

  return JSON.parse(jsonMatch[0]) as LoudnormStats;
}

function getAudioCodecArgs(ext: string, isVideo: boolean): string[] {
  if (isVideo) {
    return ["-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", `${AUDIO_LOUDNESS.sampleRateHz}`];
  }
  switch (ext) {
    case ".wav":
      return ["-c:a", "pcm_s16le", "-ar", `${AUDIO_LOUDNESS.sampleRateHz}`];
    case ".mp3":
      return ["-c:a", "libmp3lame", "-b:a", "192k", "-ar", `${AUDIO_LOUDNESS.sampleRateHz}`];
    case ".m4a":
    case ".aac":
      return ["-c:a", "aac", "-b:a", "192k", "-ar", `${AUDIO_LOUDNESS.sampleRateHz}`];
    case ".ogg":
      return ["-c:a", "libvorbis", "-q:a", "5", "-ar", `${AUDIO_LOUDNESS.sampleRateHz}`];
    case ".flac":
      return ["-c:a", "flac", "-ar", `${AUDIO_LOUDNESS.sampleRateHz}`];
    default:
      return ["-ar", `${AUDIO_LOUDNESS.sampleRateHz}`];
  }
}

function normalizeSingleFile(
  ffmpegCmd: string,
  inputFile: string,
  targetOutputFile: string,
  opts: Pick<CliOptions, "targetLufs" | "truePeakDb" | "lra">,
): void {
  const ext = path.extname(inputFile).toLowerCase();
  const isVideo = VIDEO_EXTENSIONS.has(ext);
  const isAudio = AUDIO_EXTENSIONS.has(ext);

  if (!isAudio && !isVideo) {
    throw new Error(`Ekstensi file tidak didukung: "${ext}"`);
  }

  const stats = measureLoudness(ffmpegCmd, inputFile, opts);

  // Gunakan linear=true jika input terukur valid (tidak senyap total -inf)
  const isSilent = stats.input_i === "-inf" || !Number.isFinite(Number.parseFloat(stats.input_i));
  const pass2Filter = isSilent
    ? `loudnorm=I=${opts.targetLufs}:TP=${opts.truePeakDb}:LRA=${opts.lra}`
    : [
        `loudnorm=I=${opts.targetLufs}`,
        `TP=${opts.truePeakDb}`,
        `LRA=${opts.lra}`,
        `measured_I=${stats.input_i}`,
        `measured_TP=${stats.input_tp}`,
        `measured_LRA=${stats.input_lra}`,
        `measured_thresh=${stats.input_thresh}`,
        `offset=${stats.target_offset}`,
        "linear=true",
      ].join(":");

  fs.mkdirSync(path.dirname(targetOutputFile), { recursive: true });

  const isSameFile = path.resolve(inputFile) === path.resolve(targetOutputFile);
  const actualWritePath = isSameFile
    ? path.join(
        path.dirname(targetOutputFile),
        `${path.basename(targetOutputFile, ext)}.norm-tmp${ext}`,
      )
    : targetOutputFile;

  const codecArgs = getAudioCodecArgs(ext, isVideo);
  try {
    runFfmpeg(ffmpegCmd, [
      "-hide_banner",
      "-y",
      "-i",
      inputFile,
      "-af",
      pass2Filter,
      ...codecArgs,
      actualWritePath,
    ]);

    if (isSameFile) {
      fs.renameSync(actualWritePath, targetOutputFile);
    }
  } catch (err) {
    if (isSameFile && fs.existsSync(actualWritePath)) {
      fs.unlinkSync(actualWritePath);
    }
    throw err;
  }

  const duration = probeMediaDuration(targetOutputFile);
  console.log(
    `[OK] ${path.relative(process.cwd(), targetOutputFile)} | Awal: ${stats.input_i} LUFS (TP ${stats.input_tp} dB) -> Target: ${opts.targetLufs} LUFS (TP ${opts.truePeakDb} dB) | Durasi: ${duration.toFixed(2)} dtk`,
  );
}

function collectMediaFiles(dirPath: string): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMediaFiles(fullPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (
        (AUDIO_EXTENSIONS.has(ext) || VIDEO_EXTENSIONS.has(ext)) &&
        !entry.name.includes(".normalized.")
      ) {
        files.push(fullPath);
      }
    }
  }
  return files;
}

function defaultNormalizedName(filePath: string): string {
  const ext = path.extname(filePath);
  const base = path.basename(filePath, ext);
  return path.join(path.dirname(filePath), `${base}.normalized${ext}`);
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  if (!options) {
    return;
  }

  const inputAbs = path.resolve(process.cwd(), options.inputPath);
  if (!fs.existsSync(inputAbs)) {
    throw new Error(`Input tidak ditemukan: ${inputAbs}`);
  }

  const ffmpegInfo = resolveMediaBinary("ffmpeg");
  console.log(
    `[NORMALIZE] FFmpeg: ${ffmpegInfo.command} (${ffmpegInfo.source})`,
  );
  console.log(
    `[NORMALIZE] Target: ${options.targetLufs} LUFS | True Peak: ${options.truePeakDb} dB | LRA: ${options.lra}`,
  );

  const stat = fs.statSync(inputAbs);
  if (stat.isFile()) {
    const outFile = options.inPlace
      ? inputAbs
      : options.outputPath
        ? path.resolve(process.cwd(), options.outputPath)
        : defaultNormalizedName(inputAbs);
    normalizeSingleFile(ffmpegInfo.command, inputAbs, outFile, options);
    return;
  }

  if (stat.isDirectory()) {
    const files = collectMediaFiles(inputAbs);
    if (files.length === 0) {
      console.log(`Tidak ada file audio/video yang ditemukan di: ${options.inputPath}`);
      return;
    }

    console.log(`[NORMALIZE] Memproses ${files.length} file di "${options.inputPath}"...`);
    for (const file of files) {
      const rel = path.relative(inputAbs, file);
      const outFile = options.inPlace
        ? file
        : options.outputPath
          ? path.resolve(process.cwd(), options.outputPath, rel)
          : defaultNormalizedName(file);
      normalizeSingleFile(ffmpegInfo.command, file, outFile, options);
    }
  }
}

try {
  main();
} catch (err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`\n[ERROR] ${message}`);
  process.exit(1);
}
