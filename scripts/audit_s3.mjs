#!/usr/bin/env node
/**
 * scripts/audit_s3.mjs
 *
 * Audit anti-error Linux Colab & keamanan repo publik untuk Aruna Pada Season 3:
 * 1. Verifikasi kecocokan case-sensitive 100% seluruh path aset `public/` yang
 *    dipanggil di `src/season3/` dan `src/data/season3/` (anti-404 di Linux!).
 * 2. Verifikasi seluruh SVG di `public/svg/s3/` valid XML, memiliki `viewBox`,
 *    dan 0 referensi URL eksternal (`http://` / `https://` di luar xmlns standar).
 * 3. Verifikasi seluruh 5 master MP3 `public/audio/mixed/s3/*.mp3` eksis, valid
 *    via `ffprobe`, dan cocok dengan durasi `calculateMetadata` (+90 frame opening).
 * 4. Verifikasi 0 file di `public/` berukuran >95 MB.
 * 5. Verifikasi 0 pola API key (`AIza...`, `AQ.Ab8RN...`, `ghp_...`, `github_pat_...`)
 *    di luar `.env`, serta `.env` & `cache/` benar-benar diabaikan oleh Git.
 */

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const SLUGS = ["s3e1", "s3e2", "s3e3", "s3e4", "s3e5"];
const OPENING_FRAMES = 90;

function findFfprobe() {
  if (process.env.FFPROBE_PATH && fs.existsSync(process.env.FFPROBE_PATH)) {
    return process.env.FFPROBE_PATH;
  }
  const probe = spawnSync("ffprobe", ["-version"], { stdio: "ignore" });
  if (!probe.error && probe.status === 0) return "ffprobe";
  const ext = process.platform === "win32" ? ".exe" : "";
  const remotionDir = path.join(ROOT, "node_modules", "@remotion");
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (entry.startsWith("compositor-")) {
        const candidate = path.join(remotionDir, entry, `ffprobe${ext}`);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error("ffprobe tidak ditemukan.");
}

/** Cek eksistensi path secara ketat CASE-SENSITIVE (penting di Windows untuk target Linux Colab!) */
function existsCaseSensitive(baseDir, relPath) {
  const parts = relPath.replace(/\\/g, "/").replace(/^\/+/, "").split("/").filter(Boolean);
  let cur = baseDir;
  for (const part of parts) {
    if (!fs.existsSync(cur) || !fs.statSync(cur).isDirectory()) return false;
    const entries = fs.readdirSync(cur);
    if (!entries.includes(part)) return false;
    cur = path.join(cur, part);
  }
  return fs.existsSync(cur) && fs.statSync(cur).isFile();
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

/** Validasi struktur XML ringan (balanced open/close tags & root <svg>) */
function validateSvgXml(content) {
  const errors = [];
  if (!/<svg\b[^>]*>/.test(content) || !/<\/svg>\s*$/.test(content.trim())) {
    errors.push("Root <svg>...</svg> tidak lengkap");
  }
  if (!/\bviewBox\s*=\s*"[^"]+"/.test(content)) {
    errors.push("Atribut viewBox tidak ditemukan");
  }
  // Hapus deklarasi namespace SVG standar sebelum mengecek URL eksternal
  const stripped = content.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "");
  if (/https?:\/\//i.test(stripped)) {
    errors.push("Ditemukan referensi URL eksternal (http:// atau https://)");
  }
  // Cek keseimbangan tag XML sederhana
  const noComments = content.replace(/<!--[\s\S]*?-->/g, "");
  const stack = [];
  const tagRe = /<(\/?)([a-zA-Z][\w:-]*)(?:\s[^<>]*?)?(\/?)>/g;
  let m;
  while ((m = tagRe.exec(noComments)) !== null) {
    const [, closing, tagName, selfClosing] = m;
    if (selfClosing === "/") continue;
    if (closing === "/") {
      const top = stack.pop();
      if (top !== tagName) {
        errors.push(`Tag XML tidak seimbang: </${tagName}> (seharusnya </${top ?? "EOF"}>)`);
        break;
      }
    } else {
      stack.push(tagName);
    }
  }
  if (stack.length > 0 && errors.length === 0) {
    errors.push(`Tag XML belum ditutup: <${stack[stack.length - 1]}>`);
  }
  return errors;
}

function main() {
  const failures = [];
  const ffprobe = findFfprobe();

  // =========================================================================
  // 1. Audit case-sensitive seluruh path aset yang dipanggil di src/season3 & src/data/season3
  // =========================================================================
  const codeFiles = [
    ...walkFiles(path.join(ROOT, "src", "season3")),
    ...walkFiles(path.join(ROOT, "src", "data", "season3")),
  ];
  const referencedPublicPaths = new Set();
  const assetPathRe = /["']((?:svg|audio)\/[a-zA-Z0-9_./-]+\.(?:svg|mp3|wav|json))["']/g;

  for (const file of codeFiles) {
    const text = fs.readFileSync(file, "utf-8");
    let m;
    while ((m = assetPathRe.exec(text)) !== null) {
      referencedPublicPaths.add(m[1]);
    }
  }

  const missingCasePaths = [];
  for (const rel of referencedPublicPaths) {
    if (!existsCaseSensitive(PUBLIC_DIR, rel)) {
      missingCasePaths.push(rel);
    }
  }
  if (missingCasePaths.length > 0) {
    failures.push(`Path aset tidak cocok/hilang (case-sensitive): ${missingCasePaths.join(", ")}`);
  }

  // =========================================================================
  // 2. Audit seluruh SVG di public/svg/s3/
  // =========================================================================
  const svgFiles = walkFiles(path.join(PUBLIC_DIR, "svg", "s3")).filter((f) =>
    f.endsWith(".svg"),
  );
  const svgErrors = [];
  for (const svgPath of svgFiles) {
    const xml = fs.readFileSync(svgPath, "utf-8");
    const errs = validateSvgXml(xml);
    if (errs.length > 0) {
      svgErrors.push(`${path.relative(ROOT, svgPath)}: ${errs.join("; ")}`);
    }
  }
  if (svgFiles.length < 28) {
    failures.push(`Jumlah SVG Season 3 kurang dari 28 (ditemukan ${svgFiles.length}).`);
  }
  if (svgErrors.length > 0) {
    failures.push(`SVG bermasalah: ${svgErrors.join(" | ")}`);
  }

  // =========================================================================
  // 3. Audit 5 master MP3 public/audio/mixed/s3/*.mp3 + durasi calculateMetadata (+90f)
  // =========================================================================
  const audioSummary = [];
  for (const slug of SLUGS) {
    const srcM = JSON.parse(
      fs.readFileSync(path.join(ROOT, "src", "data", "season3", slug, "audio_manifest.json"), "utf-8"),
    );
    const pubMPath = path.join(PUBLIC_DIR, "audio", "mixed", "s3", `${slug}-manifest.json`);
    if (!existsCaseSensitive(PUBLIC_DIR, `audio/mixed/s3/${slug}-manifest.json`)) {
      failures.push(`Public manifest tidak ditemukan: public/audio/mixed/s3/${slug}-manifest.json`);
    } else {
      const pubM = JSON.parse(fs.readFileSync(pubMPath, "utf-8"));
      if (JSON.stringify(srcM) !== JSON.stringify(pubM)) {
        failures.push(`Manifest src & public tidak sinkron untuk ${slug}`);
      }
    }

    const mp3Rel = srcM.mixedTrackPublicPath;
    if (!existsCaseSensitive(PUBLIC_DIR, mp3Rel)) {
      failures.push(`Master MP3 tidak ditemukan: public/${mp3Rel}`);
      continue;
    }
    const mp3Abs = path.join(PUBLIC_DIR, mp3Rel);
    const durStr = execFileSync(
      ffprobe,
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        mp3Abs,
      ],
      { encoding: "utf-8" },
    ).trim();
    const mp3DurSec = Number.parseFloat(durStr);
    const mp3Frames = Math.ceil(mp3DurSec * (srcM.fps || 30));
    const calcTotalFrames = Math.max(srcM.totalDurationInFrames, mp3Frames) + OPENING_FRAMES;
    if (!Number.isFinite(mp3DurSec) || mp3DurSec < 60) {
      failures.push(`Durasi MP3 tidak wajar untuk ${slug}: ${durStr}s`);
    }
    if (srcM.totalDurationInFrames < mp3Frames) {
      failures.push(
        `Durasi manifest ${slug} (${srcM.totalDurationInFrames}f) < durasi MP3 (${mp3Frames}f)`,
      );
    }

    let sfxCount = 0;
    for (const seg of srcM.segments) sfxCount += (seg.sfxCues || []).length;

    audioSummary.push({
      episodeId: srcM.episodeId,
      mp3Sec: +mp3DurSec.toFixed(2),
      episodeFrames: Math.max(srcM.totalDurationInFrames, mp3Frames),
      totalWithOpeningFrames: calcTotalFrames,
      totalWithOpeningSec: +(calcTotalFrames / (srcM.fps || 30)).toFixed(2),
      realVoCount: srcM.realVoCount,
      placeholderVoCount: srcM.placeholderVoCount,
      totalSegments: srcM.segments.length,
      sfxCount,
    });
  }

  // =========================================================================
  // 4. Audit ukuran public/ (0 file > 95 MB)
  // =========================================================================
  const publicFiles = walkFiles(PUBLIC_DIR);
  let totalPublicBytes = 0;
  let maxFileBytes = 0;
  let maxFileName = "";
  const over95 = [];
  for (const f of publicFiles) {
    const sz = fs.statSync(f).size;
    totalPublicBytes += sz;
    if (sz > maxFileBytes) {
      maxFileBytes = sz;
      maxFileName = path.relative(ROOT, f);
    }
    if (sz > 95 * 1024 * 1024) over95.push(path.relative(ROOT, f));
  }
  if (over95.length > 0) {
    failures.push(`File di public/ > 95 MB: ${over95.join(", ")}`);
  }

  // =========================================================================
  // 5. Audit keamanan API key & .gitignore (.env dan cache/ harus terabaikan)
  // =========================================================================
  const secretRe =
    /AIza[0-9A-Za-z_-]{20,}|AQ\.Ab8RN[0-9A-Za-z_-]{15,}|ghp_[0-9A-Za-z]{20,}|github_pat_[0-9A-Za-z_]{20,}/;
  const secretHits = [];
  const scanRoots = ["src", "scripts", "render_on_colab.ipynb", "package.json", ".env.example"];
  for (const target of scanRoots) {
    const abs = path.join(ROOT, target);
    if (!fs.existsSync(abs)) continue;
    const files = fs.statSync(abs).isDirectory() ? walkFiles(abs) : [abs];
    for (const f of files) {
      if (!/\.(ts|tsx|js|mjs|json|md|ipynb|yml|yaml|txt|example)$/i.test(f)) continue;
      if (secretRe.test(fs.readFileSync(f, "utf-8"))) {
        secretHits.push(path.relative(ROOT, f));
      }
    }
  }
  if (secretHits.length > 0) {
    failures.push(`Pola API key/secret ditemukan di: ${secretHits.join(", ")}`);
  }

  const checkIgnored = (p) =>
    spawnSync("git", ["check-ignore", "-q", p], { cwd: ROOT }).status === 0;
  const envIgnored = checkIgnored(".env");
  const cacheIgnored = checkIgnored("cache/tts/s3/s3e1/s3e1_01.wav");
  if (!envIgnored) failures.push(".env TIDAK diabaikan oleh .gitignore!");
  if (!cacheIgnored) failures.push("cache/ TIDAK diabaikan oleh .gitignore!");

  // Cek validitas JSON render_on_colab.ipynb
  try {
    JSON.parse(fs.readFileSync(path.join(ROOT, "render_on_colab.ipynb"), "utf-8"));
  } catch (e) {
    failures.push(`render_on_colab.ipynb bukan JSON valid: ${e.message}`);
  }

  const report = {
    status: failures.length === 0 ? "PASS" : "FAIL",
    referencedPublicPathsCount: referencedPublicPaths.size,
    missingCasePaths,
    svgCount: svgFiles.length,
    svgErrors,
    audioSummary,
    publicAudit: {
      files: publicFiles.length,
      totalMB: +(totalPublicBytes / (1024 * 1024)).toFixed(2),
      maxFile: maxFileName,
      maxMB: +(maxFileBytes / (1024 * 1024)).toFixed(2),
      over95Count: over95.length,
    },
    security: {
      secretHits,
      envIgnored,
      cacheIgnored,
    },
    failures,
  };

  console.log(JSON.stringify(report, null, 2));
  if (failures.length > 0) {
    process.exit(1);
  }
}

main();
