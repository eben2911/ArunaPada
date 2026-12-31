import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { BRAND_PALETTE } from "../design/brandTheme";
import { PALETTE, SAFE_AREA, STROKE } from "../design/palette";
import { SvgProp } from "../season2/components/SvgProp";
import { S2_SPRING_CONFIG, S2_TYPOGRAPHY } from "../season2/theme";

export type S3MotionPreset =
  | "vehicleRoad"
  | "vehicleTrain"
  | "vehicleBike"
  | "vehiclePlane"
  | "trafficRed"
  | "trafficYellow"
  | "trafficGreen"
  | "crosswalk"
  | "trafficQuiz"
  | "profession"
  | "publicPlace"
  | "natureMountain"
  | "natureRiver"
  | "natureWaterfall"
  | "natureLake"
  | "natureBeach"
  | "gentleFloat";

export type S3ReviewCardItem = {
  path: string;
  label: string;
  subLabel?: string;
  color: string;
};

export type Season3MotionStageProps = {
  preset: S3MotionPreset;
  /** Path SVG utama di public/ (dipanggil via staticFile() di SvgProp) */
  primaryProp: string;
  /** Path SVG pendamping opsional (mis. alat profesi, mobil berhenti, rambu pejalan kaki) */
  secondaryProp?: string;
  /** Label opsional untuk pendamping (mis. "Stetoskop", "Selang Air") */
  secondaryLabel?: string;
  /** Warna aura lembut */
  accentColor: string;
  /** Frame lokal segmen */
  localFrame: number;
  /** Durasi segmen dalam frame */
  segmentDurationFrames: number;
  /** Khusus trafficQuiz: warna lampu yang disorot ('red' | 'yellow' | 'green') */
  quizHighlight?: "red" | "yellow" | "green";
};

/**
 * Season3MotionStage — Panggung animasi tengah khusus Season 3 dengan gerak
 * melandai low-stimulation untuk seluruh 5 tema episode:
 * - Ep 1: Kendaraan meluncur pelan (jalan, rel, sepeda, pesawat di langit)
 * - Ep 2: Lampu lalu lintas menyala lembut (tanpa kedip tajam) & zebra cross
 * - Ep 3: Karakter profesi utuh berseragam + ikon alat kerja pendamping
 * - Ep 4: Gedung tempat umum ramah dalam bingkai hangat
 * - Ep 5: Efek alam tenang (awan gunung, aliran sungai, tirai air terjun, riak danau, ombak pantai)
 */
export const Season3MotionStage: React.FC<Season3MotionStageProps> = ({
  preset,
  primaryProp,
  secondaryProp,
  secondaryLabel,
  accentColor,
  localFrame,
  segmentDurationFrames,
  quizHighlight,
}) => {
  const { fps } = useVideoConfig();
  const tSec = localFrame / fps;

  const enter = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: S2_SPRING_CONFIG.slowReveal,
  });

  // =========================================================================
  // EPISODE 1 — KENDARAAN MELUNCUR PELAN
  // =========================================================================
  if (
    preset === "vehicleRoad" ||
    preset === "vehicleTrain" ||
    preset === "vehicleBike"
  ) {
    const glideInX = interpolate(enter, [0, 1], [-140, 0]);
    const cruiseX = Math.sin(tSec * Math.PI * 0.45) * 26;
    const bounceY =
      preset === "vehicleTrain"
        ? Math.sin(tSec * Math.PI * 1.4) * 2.5
        : Math.sin(tSec * Math.PI * 1.8) * 4.5;

    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 226,
          display: "flex",
          justifyContent: "center",
          zIndex: 5,
        }}
      >
        <div
          style={{
            position: "relative",
            transform: `translate(${glideInX + cruiseX}px, ${bounceY}px)`,
          }}
        >
          {/* Garis angin/asap lembut non-stimulasi */}
          {preset === "vehicleTrain" && (
            <svg
              width={460}
              height={100}
              viewBox="0 0 460 100"
              style={{
                position: "absolute",
                top: -54,
                left: 0,
                pointerEvents: "none",
              }}
              aria-hidden="true"
            >
              {[0, 1, 2].map((idx) => {
                const puffPhase = ((tSec * 0.55 + idx * 0.33) % 1);
                const cx = 148 - puffPhase * 82;
                const cy = 78 - puffPhase * 52;
                const r = 10 + puffPhase * 14;
                const op = Math.sin(puffPhase * Math.PI) * 0.65;
                return (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={PALETTE.neutral.cloudWhite}
                    stroke={STROKE.softColor}
                    strokeWidth={2.5}
                    opacity={op}
                  />
                );
              })}
            </svg>
          )}
          <SvgProp
            publicPath={primaryProp}
            width={450}
            height={340}
            localFrame={localFrame}
            glowColor={accentColor}
          />
        </div>
      </div>
    );
  }

  if (preset === "vehiclePlane") {
    const glideX = interpolate(enter, [0, 1], [-180, 0]) + Math.sin(tSec * Math.PI * 0.42) * 34;
    const floatY = interpolate(enter, [0, 1], [46, 0]) + Math.sin(tSec * Math.PI * 0.72) * 14;
    const tiltDeg = -3 + Math.sin(tSec * Math.PI * 0.72) * 2.5;

    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: SAFE_AREA.top + 132,
          display: "flex",
          justifyContent: "center",
          zIndex: 5,
        }}
      >
        <div
          style={{
            transform: `translate(${glideX}px, ${floatY}px) rotate(${tiltDeg}deg)`,
          }}
        >
          <SvgProp
            publicPath={primaryProp}
            width={470}
            height={340}
            localFrame={localFrame}
            glowColor={PALETTE.accents.powderBlue}
          />
        </div>
      </div>
    );
  }

  // =========================================================================
  // EPISODE 2 — LAMPU LALU LINTAS & ZEBRA CROSS
  // =========================================================================
  if (
    preset === "trafficRed" ||
    preset === "trafficYellow" ||
    preset === "trafficGreen"
  ) {
    const haloPulse = 0.85 + 0.15 * Math.sin(tSec * Math.PI * 0.85);
    const haloColor =
      preset === "trafficRed"
        ? PALETTE.accents.coralRose
        : preset === "trafficYellow"
          ? BRAND_PALETTE.butterSun
          : BRAND_PALETTE.softSage;

    // Gerak mobil lembut sesuai warna lampu:
    // Merah: melambat berhenti tenang | Kuning: diam bersiap | Hijau: meluncur maju pelan
    const carShiftX =
      preset === "trafficRed"
        ? interpolate(enter, [0, 1], [-48, 0])
        : preset === "trafficGreen"
          ? interpolate(
              localFrame,
              [18, Math.max(40, segmentDurationFrames)],
              [0, 148],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          : 0;
    const carBobY =
      preset === "trafficGreen" ? Math.sin(tSec * Math.PI * 1.6) * 3.5 : 0;

    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 204,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 44,
          zIndex: 5,
        }}
      >
        <div style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top:
                preset === "trafficRed"
                  ? "24%"
                  : preset === "trafficYellow"
                    ? "44%"
                    : "64%",
              width: 150,
              height: 150,
              marginLeft: -75,
              marginTop: -75,
              borderRadius: "50%",
              backgroundColor: haloColor,
              opacity: 0.36 * haloPulse,
              filter: "blur(18px)",
              pointerEvents: "none",
            }}
          />
          <SvgProp
            publicPath={primaryProp}
            width={256}
            height={390}
            localFrame={localFrame}
            glowColor={haloColor}
          />
        </div>

        {secondaryProp && (
          <div
            style={{
              transform: `translate(${carShiftX}px, ${carBobY}px)`,
              marginBottom: 14,
            }}
          >
            <SvgProp
              publicPath={secondaryProp}
              width={350}
              height={264}
              localFrame={Math.max(0, localFrame - 6)}
              glowColor={accentColor}
            />
          </div>
        )}
      </div>
    );
  }

  if (preset === "crosswalk") {
    const glance = Math.sin(tSec * Math.PI * 0.75);
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 204,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          zIndex: 5,
        }}
      >
        {/* Petunjuk arah tengok kiri - kanan yang sangat tenang */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            backgroundColor: "rgba(255, 248, 238, 0.92)",
            border: `3px solid ${STROKE.color}`,
            borderRadius: 999,
            padding: "8px 24px",
          }}
        >
          <span
            style={{
              fontFamily: S2_TYPOGRAPHY.headingFont,
              fontSize: 24,
              fontWeight: S2_TYPOGRAPHY.weights.bold,
              color: BRAND_PALETTE.cocoaInk,
              opacity: glance < 0 ? 1 : 0.45,
              transform: `scale(${glance < 0 ? 1.06 : 0.96})`,
            }}
          >
            ← KIRI
          </span>
          <span
            style={{
              fontFamily: S2_TYPOGRAPHY.headingFont,
              fontSize: 20,
              color: PALETTE.neutral.mutedInk,
            }}
          >
            •
          </span>
          <span
            style={{
              fontFamily: S2_TYPOGRAPHY.headingFont,
              fontSize: 24,
              fontWeight: S2_TYPOGRAPHY.weights.bold,
              color: BRAND_PALETTE.cocoaInk,
              opacity: glance >= 0 ? 1 : 0.45,
              transform: `scale(${glance >= 0 ? 1.06 : 0.96})`,
            }}
          >
            KANAN →
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: 36 }}>
          <SvgProp
            publicPath={primaryProp}
            width={410}
            height={280}
            localFrame={localFrame}
            glowColor={BRAND_PALETTE.butterSun}
          />
          {secondaryProp && (
            <SvgProp
              publicPath={secondaryProp}
              width={224}
              height={310}
              localFrame={Math.max(0, localFrame - 8)}
              glowColor={PALETTE.accents.powderBlue}
            />
          )}
        </div>
      </div>
    );
  }

  if (preset === "trafficQuiz") {
    const items: ReadonlyArray<{
      key: "red" | "yellow" | "green";
      path: string;
      label: string;
      color: string;
    }> = [
      { key: "red", path: "svg/s3/ep2/lampu_merah.svg", label: "BERHENTI", color: PALETTE.accents.coralRose },
      { key: "yellow", path: "svg/s3/ep2/lampu_kuning.svg", label: "HATI-HATI", color: BRAND_PALETTE.butterSun },
      { key: "green", path: "svg/s3/ep2/lampu_hijau.svg", label: "BOLEH JALAN", color: BRAND_PALETTE.softSage },
    ];
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 214,
          display: "flex",
          justifyContent: "center",
          gap: 32,
          zIndex: 5,
        }}
      >
        {items.map((item, idx) => {
          const active = !quizHighlight || quizHighlight === item.key;
          return (
            <div
              key={item.key}
              style={{
                backgroundColor: PALETTE.neutral.cloudWhite,
                border: `4px solid ${STROKE.color}`,
                boxShadow: `0 6px 0 ${item.color}`,
                borderRadius: 28,
                padding: "14px 18px 12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                opacity: active ? 1 : 0.55,
                transform: `scale(${quizHighlight === item.key ? 1.07 : 0.96})`,
              }}
            >
              <SvgProp
                publicPath={item.path}
                width={156}
                height={240}
                localFrame={Math.max(0, localFrame - idx * 5)}
                glowColor={quizHighlight === item.key ? item.color : undefined}
              />
              <span
                style={{
                  fontFamily: S2_TYPOGRAPHY.headingFont,
                  fontSize: 22,
                  fontWeight: S2_TYPOGRAPHY.weights.bold,
                  color: BRAND_PALETTE.cocoaInk,
                }}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // =========================================================================
  // EPISODE 3 — KARAKTER PROFESI UTUH BERSERAGAM + ALAT KERJA
  // =========================================================================
  if (preset === "profession") {
    const floatToolY = Math.sin(tSec * Math.PI * 0.95) * 8;
    const charBreathY = Math.sin(tSec * Math.PI * 0.8) * 3;
    const toolEnter = spring({
      frame: Math.max(0, localFrame - 12),
      fps,
      config: S2_SPRING_CONFIG.gentle,
    });

    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 192,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
          zIndex: 5,
        }}
      >
        {/* Sosok profesi utuh dari kepala sampai kaki */}
        <div style={{ transform: `translateY(${charBreathY}px)` }}>
          <SvgProp
            publicPath={primaryProp}
            width={344}
            height={440}
            localFrame={localFrame}
            glowColor={accentColor}
          />
        </div>

        {/* Kartu ikon alat kerja pendamping */}
        {secondaryProp && (
          <div
            style={{
              backgroundColor: "rgba(255, 252, 246, 0.96)",
              border: `4px solid ${STROKE.color}`,
              boxShadow: `0 6px 0 ${accentColor}`,
              borderRadius: 30,
              padding: "18px 20px 14px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              opacity: toolEnter,
              transform: `translateY(${interpolate(toolEnter, [0, 1], [18, 0]) + floatToolY}px)`,
            }}
          >
            <SvgProp
              publicPath={secondaryProp}
              width={186}
              height={186}
              localFrame={Math.max(0, localFrame - 12)}
            />
            {secondaryLabel && (
              <span
                style={{
                  fontFamily: S2_TYPOGRAPHY.headingFont,
                  fontSize: 24,
                  fontWeight: S2_TYPOGRAPHY.weights.bold,
                  color: BRAND_PALETTE.cocoaInk,
                }}
              >
                {secondaryLabel}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // EPISODE 4 — TEMPAT UMUM & FUNGSINYA
  // =========================================================================
  if (preset === "publicPlace") {
    const gentleLift = Math.sin(tSec * Math.PI * 0.65) * 4;
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 204,
          display: "flex",
          justifyContent: "center",
          zIndex: 5,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(255, 252, 246, 0.92)",
            border: `4.5px solid ${STROKE.color}`,
            boxShadow: `0 10px 0 ${accentColor}`,
            borderRadius: 38,
            padding: "18px 26px",
            transform: `translateY(${gentleLift}px)`,
          }}
        >
          <SvgProp
            publicPath={primaryProp}
            width={520}
            height={364}
            localFrame={localFrame}
            glowColor={accentColor}
          />
        </div>
      </div>
    );
  }

  // =========================================================================
  // EPISODE 5 — BENTANG ALAM TENANG DENGAN GERAK ALAM HALUS
  // =========================================================================
  if (
    preset === "natureMountain" ||
    preset === "natureRiver" ||
    preset === "natureWaterfall" ||
    preset === "natureLake" ||
    preset === "natureBeach"
  ) {
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 204,
          display: "flex",
          justifyContent: "center",
          zIndex: 5,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 580,
            height: 396,
            backgroundColor: "rgba(255, 252, 246, 0.92)",
            border: `4.5px solid ${STROKE.color}`,
            boxShadow: `0 10px 0 ${accentColor}`,
            borderRadius: 38,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SvgProp
            publicPath={primaryProp}
            width={548}
            height={368}
            localFrame={localFrame}
            glowColor={accentColor}
          />

          {/* Overlay animasi alam super tenang (low-stimulation) */}
          <svg
            width={580}
            height={396}
            viewBox="0 0 580 396"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            aria-hidden="true"
          >
            {preset === "natureMountain" && (
              <g transform={`translate(${Math.sin(tSec * Math.PI * 0.25) * 28}, 0)`} opacity={0.78}>
                <ellipse cx={166} cy={92} rx={44} ry={18} fill={PALETTE.neutral.cloudWhite} />
                <ellipse cx={426} cy={112} rx={38} ry={15} fill={PALETTE.neutral.cloudWhite} />
              </g>
            )}

            {preset === "natureRiver" && (
              <g
                fill="none"
                stroke={PALETTE.neutral.cloudWhite}
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.72}
              >
                <path
                  d="M 278 190 Q 306 238 258 286 T 292 362"
                  strokeDasharray="24 30"
                  strokeDashoffset={-tSec * 28}
                />
                <path
                  d="M 312 198 Q 338 248 292 296 T 326 364"
                  strokeDasharray="20 34"
                  strokeDashoffset={-tSec * 22}
                />
              </g>
            )}

            {preset === "natureWaterfall" && (
              <g>
                <g
                  fill="none"
                  stroke={PALETTE.neutral.cloudWhite}
                  strokeWidth={6}
                  strokeLinecap="round"
                  opacity={0.78}
                >
                  <line
                    x1={270}
                    y1={122}
                    x2={270}
                    y2={312}
                    strokeDasharray="22 24"
                    strokeDashoffset={-tSec * 44}
                  />
                  <line
                    x1={296}
                    y1={122}
                    x2={296}
                    y2={314}
                    strokeDasharray="26 22"
                    strokeDashoffset={-tSec * 38}
                  />
                  <line
                    x1={322}
                    y1={122}
                    x2={322}
                    y2={310}
                    strokeDasharray="20 26"
                    strokeDashoffset={-tSec * 48}
                  />
                </g>
                {/* Buih air lembut berdenyut pelan di dasar air terjun */}
                {[256, 294, 332].map((cx, i) => (
                  <circle
                    key={cx}
                    cx={cx}
                    cy={322}
                    r={12 + Math.sin(tSec * Math.PI * 1.1 + i * 1.6) * 4}
                    fill={PALETTE.neutral.cloudWhite}
                    opacity={0.72}
                  />
                ))}
              </g>
            )}

            {preset === "natureLake" && (
              <g
                fill="none"
                stroke={PALETTE.neutral.cloudWhite}
                strokeWidth={3.5}
                opacity={0.68}
              >
                {[0, 1].map((i) => {
                  const p = (tSec * 0.35 + i * 0.5) % 1;
                  return (
                    <ellipse
                      key={i}
                      cx={290}
                      cy={278}
                      rx={36 + p * 116}
                      ry={9 + p * 26}
                      opacity={(1 - p) * 0.72}
                    />
                  );
                })}
              </g>
            )}

            {preset === "natureBeach" && (
              <g
                transform={`translate(${Math.sin(tSec * Math.PI * 0.55) * 18}, ${Math.sin(tSec * Math.PI * 0.55) * 7})`}
                fill="none"
                stroke={PALETTE.neutral.cloudWhite}
                strokeWidth={6}
                strokeLinecap="round"
                opacity={0.82}
              >
                <path d="M 62 280 Q 178 264 294 280 T 520 280" />
                <path d="M 88 308 Q 204 294 316 308 T 502 308" opacity={0.62} />
              </g>
            )}
          </svg>
        </div>
      </div>
    );
  }

  // Fallback halus
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 224,
        display: "flex",
        justifyContent: "center",
        zIndex: 5,
      }}
    >
      <SvgProp
        publicPath={primaryProp}
        width={400}
        height={340}
        localFrame={localFrame}
        glowColor={accentColor}
      />
    </div>
  );
};

export type Season3ReviewGridProps = {
  items: readonly S3ReviewCardItem[];
  localFrame: number;
  segmentDurationFrames: number;
  /** Jika true, tiap kartu membesar halus secara bergantian sepanjang segmen ulasan */
  sequentialHighlight?: boolean;
};

/**
 * Season3ReviewGrid — Grid kartu ulasan bersih di akhir setiap episode Season 3.
 * Mendukung pembesaran halus bergantian (Ep 1 kendaraan & Ep 5 alam) serta sub-label fungsi (Ep 4).
 */
export const Season3ReviewGrid: React.FC<Season3ReviewGridProps> = ({
  items,
  localFrame,
  segmentDurationFrames,
  sequentialHighlight = true,
}) => {
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: S2_SPRING_CONFIG.gentle,
  });

  const activeWindow = Math.max(
    1,
    Math.floor(Math.max(90, segmentDurationFrames - 30) / Math.max(1, items.length)),
  );
  const activeIndex = sequentialHighlight
    ? Math.min(items.length - 1, Math.floor(Math.max(0, localFrame - 12) / activeWindow))
    : -1;

  const isFive = items.length >= 5;
  const cardWidth = isFive ? 186 : 228;
  const imgSize = isFive ? 132 : 156;

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.top + 162,
        left: SAFE_AREA.left + 196,
        right: SAFE_AREA.left + 196,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 20,
        zIndex: 6,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
      }}
    >
      {items.map((item, idx) => {
        const isHighlighted = sequentialHighlight && idx === activeIndex;
        const cardScale = isHighlighted ? 1.07 : 0.98;
        return (
          <div
            key={item.path}
            style={{
              width: cardWidth,
              backgroundColor: PALETTE.neutral.cloudWhite,
              border: `4px solid ${STROKE.color}`,
              boxShadow: isHighlighted
                ? `0 10px 0 ${item.color}`
                : `0 5px 0 ${item.color}`,
              borderRadius: 26,
              padding: "12px 10px 12px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              transform: `scale(${cardScale})`,
            }}
          >
            <SvgProp
              publicPath={item.path}
              width={imgSize}
              height={imgSize}
              localFrame={Math.max(0, localFrame - idx * 4)}
              glowColor={isHighlighted ? item.color : undefined}
            />
            <span
              style={{
                fontFamily: S2_TYPOGRAPHY.headingFont,
                fontSize: isFive ? 20 : 22,
                fontWeight: S2_TYPOGRAPHY.weights.bold,
                color: BRAND_PALETTE.cocoaInk,
                textAlign: "center",
                lineHeight: 1.15,
              }}
            >
              {item.label}
            </span>
            {item.subLabel && (
              <span
                style={{
                  fontFamily: S2_TYPOGRAPHY.bodyFont,
                  fontSize: 16,
                  fontWeight: S2_TYPOGRAPHY.weights.semibold,
                  color: PALETTE.neutral.mutedInk,
                  textAlign: "center",
                  lineHeight: 1.18,
                }}
              >
                {item.subLabel}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};
