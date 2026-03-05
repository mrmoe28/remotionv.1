import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { noise2D } from "@remotion/noise";

// ─── Load Font ───────────────────────────────────────────
const { fontFamily } = loadFont();

// ─── Color Palette ───────────────────────────────────────
const COLORS = {
  darkBg: "#0a0f1a",
  accent: "#f59e0b",
  accentGlow: "#fbbf24",
  white: "#ffffff",
  gray: "#94a3b8",
};

// ─── Background Layer with Noise Movement ────────────────
const BgImage: React.FC<{ src: string; opacity?: number; zoom?: number }> = ({
  src,
  opacity = 0.35,
  zoom = 1,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 150], [zoom, zoom + 0.05], {
    extrapolateRight: "clamp",
  });
  // Organic drift using noise
  const driftX = noise2D("bgX", frame / 200, 0) * 8;
  const driftY = noise2D("bgY", 0, frame / 200) * 8;

  return (
    <AbsoluteFill>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${driftX}px, ${driftY}px)`,
          opacity,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,15,26,0.65) 0%, rgba(10,15,26,0.85) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ─── Floating Particles (noise-driven) ──────────────────
const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  const particles = Array.from({ length: 12 }, (_, i) => {
    const x = noise2D(`px${i}`, frame / 120, i) * 500 + 540;
    const y = noise2D(`py${i}`, i, frame / 120) * 900 + 960;
    const size = 2 + noise2D(`ps${i}`, i, frame / 200) * 3;
    const o = 0.15 + noise2D(`po${i}`, frame / 150, i) * 0.2;
    return { x, y, size, o };
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            backgroundColor: COLORS.accentGlow,
            opacity: p.o,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ─── Scene 1: Hook ───────────────────────────────────────
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 12, stiffness: 80, mass: 0.8 } });
  const textOpacity = interpolate(frame, [20, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(frame, [20, 40], [60, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glowOpacity = interpolate(frame, [0, 30, 60, 90], [0.3, 0.6, 0.3, 0.6]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <BgImage src="bg-hero.png" opacity={0.4} />
      <Particles />

      {/* Logo glow */}
      <div
        style={{
          position: "absolute",
          width: 650,
          height: 650,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.accentGlow}30, transparent 70%)`,
          transform: `scale(${logoScale})`,
          opacity: glowOpacity,
        }}
      />

      {/* Logo */}
      <Img
        src={staticFile("eko_solar_favicon_filled.png")}
        style={{
          width: 380,
          height: 380,
          objectFit: "contain",
          transform: `scale(${logoScale})`,
          filter: `drop-shadow(0 0 40px ${COLORS.accent}60)`,
          marginBottom: 40,
        }}
      />

      {/* Hook text */}
      <div
        style={{
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
          textAlign: "center",
          padding: "0 60px",
        }}
      >
        <div
          style={{
            fontSize: 80,
            fontWeight: 800,
            color: COLORS.white,
            fontFamily,
            lineHeight: 1.2,
          }}
        >
          Solar Not Working?
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2: We're Live ────────────────────────────────
const LiveScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeScale = spring({ frame, fps, config: { damping: 10, stiffness: 100, mass: 0.5 } });
  const titleOpacity = interpolate(frame, [15, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [15, 35], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subtitleOpacity = interpolate(frame, [35, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
      <BgImage src="bg-about.png" opacity={0.3} />
      <Particles />

      {/* Logo */}
      <Img
        src={staticFile("eko_solar_favicon_filled.png")}
        style={{
          width: 260,
          height: 260,
          objectFit: "contain",
          transform: `scale(${badgeScale})`,
          marginBottom: 30,
        }}
      />

      {/* Badge */}
      <div
        style={{
          transform: `scale(${badgeScale})`,
          backgroundColor: COLORS.accent,
          color: COLORS.darkBg,
          fontSize: 38,
          fontWeight: 900,
          fontFamily,
          padding: "16px 48px",
          borderRadius: 50,
          marginBottom: 40,
          letterSpacing: 4,
        }}
      >
        NOW LIVE
      </div>

      {/* Company name */}
      <div style={{ opacity: titleOpacity, transform: `translateY(${titleY}px)`, textAlign: "center" }}>
        <div
          style={{
            fontSize: 96,
            fontWeight: 900,
            color: COLORS.white,
            fontFamily,
            lineHeight: 1.1,
            letterSpacing: 2,
          }}
        >
          EKO SOLAR
        </div>
        <div
          style={{
            fontSize: 68,
            fontWeight: 300,
            color: COLORS.accent,
            fontFamily,
            letterSpacing: 12,
            marginTop: 8,
          }}
        >
          PROS
        </div>
      </div>

      {/* Subtitle */}
      <div
        style={{
          opacity: subtitleOpacity,
          fontSize: 44,
          color: COLORS.gray,
          fontFamily,
          textAlign: "center",
          marginTop: 40,
          lineHeight: 1.5,
        }}
      >
        Atlanta's Solar Troubleshooting & Repair Specialist
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: Services ──────────────────────────────────
const ServicesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const services = [
    { icon: "🔍", name: "System Diagnostics", price: "$400" },
    { icon: "⚡", name: "Inverter Repair", price: "$499+" },
    { icon: "🔧", name: "Panel Replacement", price: "$499+" },
    { icon: "📋", name: "RMA Warranty Claims", price: "FREE" },
  ];

  const headerOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
      <BgImage src="bg-services.png" opacity={0.25} />
      <Particles />

      <div
        style={{
          opacity: headerOpacity,
          fontSize: 60,
          fontWeight: 800,
          color: COLORS.accent,
          fontFamily,
          textAlign: "center",
          marginBottom: 60,
          letterSpacing: 2,
        }}
      >
        WHAT WE FIX
      </div>

      {services.map((service, i) => {
        const delay = 20 + i * 15;
        const opacity = interpolate(frame, [delay, delay + 15], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const x = interpolate(frame, [delay, delay + 15], [80, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const cardScale = spring({
          frame: Math.max(0, frame - delay),
          fps,
          config: { damping: 200, stiffness: 200 },
        });

        return (
          <div
            key={service.name}
            style={{
              opacity,
              transform: `translateX(${x}px) scale(${cardScale})`,
              display: "flex",
              alignItems: "center",
              backgroundColor: "rgba(30,41,59,0.85)",
              backdropFilter: "blur(8px)",
              borderRadius: 20,
              padding: "32px 44px",
              marginBottom: 20,
              width: "100%",
              borderLeft: `4px solid ${COLORS.accent}`,
            }}
          >
            <div style={{ fontSize: 52, marginRight: 24 }}>{service.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 38, fontWeight: 700, color: COLORS.white, fontFamily }}>
                {service.name}
              </div>
            </div>
            <div style={{ fontSize: 38, fontWeight: 800, color: COLORS.accent, fontFamily }}>
              {service.price}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ─── Scene 4: Stats ─────────────────────────────────────
const StatsScene: React.FC = () => {
  const frame = useCurrentFrame();

  const stats = [
    { value: "1,500+", label: "Systems Repaired" },
    { value: "10+", label: "Years Experience" },
    { value: "ALL", label: "Brands Serviced" },
  ];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
      <BgImage src="bg-hero.png" opacity={0.2} zoom={1.1} />
      <Particles />

      {stats.map((stat, i) => {
        const delay = i * 20;
        const opacity = interpolate(frame, [delay, delay + 20], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const scale = interpolate(frame, [delay, delay + 20], [0.5, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <div
            key={stat.label}
            style={{ opacity, transform: `scale(${scale})`, textAlign: "center", marginBottom: 60 }}
          >
            <div style={{ fontSize: 110, fontWeight: 900, color: COLORS.accent, fontFamily }}>
              {stat.value}
            </div>
            <div
              style={{
                fontSize: 42,
                fontWeight: 400,
                color: COLORS.gray,
                fontFamily,
                letterSpacing: 3,
                marginTop: 8,
              }}
            >
              {stat.label.toUpperCase()}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ─── Scene 5: CTA ───────────────────────────────────────
const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const urlScale = spring({ frame: Math.max(0, frame - 30), fps, config: { damping: 12, stiffness: 80 } });
  const titleOpacity = interpolate(frame, [0, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const urlOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arrowBounce = interpolate(frame, [0, 15, 30, 45, 60, 75, 90], [0, -10, 0, -10, 0, -10, 0]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
      <BgImage src="bg-contact.png" opacity={0.3} />
      <Particles />

      {/* Logo */}
      <Img
        src={staticFile("eko_solar_favicon_filled.png")}
        style={{
          width: 180,
          height: 180,
          objectFit: "contain",
          opacity: titleOpacity,
          marginBottom: 30,
        }}
      />

      {/* Visit us */}
      <div
        style={{
          opacity: titleOpacity,
          fontSize: 54,
          fontWeight: 600,
          color: COLORS.gray,
          fontFamily,
          marginBottom: 30,
          letterSpacing: 4,
        }}
      >
        VISIT US AT
      </div>

      {/* URL */}
      <div style={{ opacity: urlOpacity, transform: `scale(${urlScale})`, textAlign: "center" }}>
        <div
          style={{
            fontSize: 48,
            fontWeight: 800,
            color: COLORS.accent,
            fontFamily,
            backgroundColor: "rgba(30,41,59,0.85)",
            backdropFilter: "blur(8px)",
            padding: "28px 48px",
            borderRadius: 20,
            border: `2px solid ${COLORS.accent}40`,
            boxShadow: `0 0 40px ${COLORS.accent}20`,
          }}
        >
          troubleshoot.ekosolarpros.com
        </div>
      </div>

      {/* Arrow */}
      <div
        style={{
          fontSize: 64,
          color: COLORS.accent,
          marginTop: 40,
          transform: `translateY(${arrowBounce}px)`,
          opacity: urlOpacity,
        }}
      >
        ↑
      </div>

      {/* Tagline */}
      <div
        style={{
          opacity: interpolate(frame, [50, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          fontSize: 40,
          color: COLORS.gray,
          fontFamily,
          textAlign: "center",
          marginTop: 50,
          lineHeight: 1.6,
        }}
      >
        We fix solar systems installed by ANY company
      </div>
    </AbsoluteFill>
  );
};

// ─── Main Composition with Transitions ──────────────────
export const EkoLaunchReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.darkBg }}>
      <TransitionSeries>
        {/* Scene 1: Hook (0-3s) */}
        <TransitionSeries.Sequence durationInFrames={90}>
          <HookScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        {/* Scene 2: Brand Reveal (3-6.5s) */}
        <TransitionSeries.Sequence durationInFrames={105}>
          <LiveScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: 12 })}
        />

        {/* Scene 3: Services (6.5-10.5s) */}
        <TransitionSeries.Sequence durationInFrames={120}>
          <ServicesScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: 12 })}
        />

        {/* Scene 4: Stats (10.5-13.5s) */}
        <TransitionSeries.Sequence durationInFrames={90}>
          <StatsScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        {/* Scene 5: CTA (13.5-15s) */}
        <TransitionSeries.Sequence durationInFrames={60}>
          <CTAScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
