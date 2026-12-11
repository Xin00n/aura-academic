import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import type React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CtaCollapseMark } from "@/components/remocn/cta-collapse-mark";
import { FirstLight } from "@/components/remocn/first-light";
import { focusPull } from "@/components/remocn/focus-pull";
import { GlassCodeBlock } from "@/components/remocn/glass-code-block";
import { KineticCenterBuild } from "@/components/remocn/kinetic-center-build";
import { pushThrough } from "@/components/remocn/push-through";
import { ShaderMeshGradient } from "@/components/remocn/shader-mesh-gradient";
import { Stage } from "@/components/remocn/stage";

const inter = loadInter("normal", {
  weights: ["400", "600", "700", "800"],
  subsets: ["latin"],
});

const mono = loadJetBrainsMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

const BG = "#08090c";
const ACCENT = "#5e6ad2";
const INK = "#ffffff";

const AI_SERVICE_SNIPPET = `// services/aiService.js — Resilient Gemini + Local Fallback Engine
static async consultAiAssistant({ query, history, userProfile, academicSummary }) {
  const cfg = getAiConfig();
  const apiKey = (cfg.api_key || process.env.GOOGLE_AI_API_KEY || "").trim();
  if (!apiKey) {
    return this.generateLocalConsultResponse({ query, userProfile, academicSummary });
  }

  const fastFallbacks = ["gemini-3.1-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash"];
  const candidates = [...new Set([cfg.model, ...fastFallbacks].filter(Boolean))];

  for (const candidate of candidates) {
    const answer = await this.callGeminiWithTimeout(candidate, query, history, academicSummary);
    if (answer) return { success: true, data: { answer, model: candidate } };
  }
  return this.generateLocalConsultResponse({ query, userProfile, academicSummary });
}`;

export const meta = {
  durationInFrames: 14400,
  fps: 60,
  width: 1920,
  height: 1080,
};

const SceneBackdrop = () => (
  <AbsoluteFill style={{ background: BG }}>
    <ShaderMeshGradient
      colors={["#08090c", "#0f1015", "#1c1d27", "#5e6ad2"]}
      speed={0.25}
      distortion={0.45}
      swirl={0.08}
      style={{ opacity: 0.55 }}
    />
  </AbsoluteFill>
);

interface Keyframe2D {
  at: number; // frame at 60fps
  scale: number;
  x?: number; // percentage shift (-50..50)
  y?: number;
}

const CameraZoom2D: React.FC<{
  keyframes: Keyframe2D[];
  children: React.ReactNode;
}> = ({ keyframes, children }) => {
  const frame = useCurrentFrame();
  const times = keyframes.map((k) => k.at);
  const scales = keyframes.map((k) => k.scale);
  const xs = keyframes.map((k) => k.x ?? 0);
  const ys = keyframes.map((k) => k.y ?? 0);

  const scale = interpolate(frame, times, scales, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const tx = interpolate(frame, times, xs, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const ty = interpolate(frame, times, ys, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        transform: `scale(${scale}) translate(${tx}%, ${ty}%)`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </div>
  );
};

const BrowserWindowFrame: React.FC<{
  url: string;
  children: React.ReactNode;
}> = ({ url, children }) => (
  <AbsoluteFill
    style={{
      justifyContent: "center",
      alignItems: "center",
      padding: "48px 72px",
    }}
  >
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 18,
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.12)",
        background: "#0f1015",
        boxShadow:
          "0 30px 90px rgba(0,0,0,0.75), 0 0 0 1px rgba(94,106,210,0.18)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: 44,
          background: "#15161e",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          gap: 10,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#ff5f57",
            }}
          />
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#febc2e",
            }}
          />
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#28c840",
            }}
          />
        </div>
        <div
          style={{
            marginLeft: 14,
            padding: "5px 16px",
            borderRadius: 8,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.06)",
            fontFamily: mono.fontFamily,
            fontSize: 13,
            color: "#9ca3af",
          }}
        >
          {url}
        </div>
      </div>
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        {children}
      </div>
    </div>
  </AbsoluteFill>
);

export default function AuraAcademicDemo() {
  return (
    <AbsoluteFill
      style={{
        background: BG,
        fontFamily: inter.fontFamily,
        color: INK,
      }}
    >
      <TransitionSeries>
        {/* Beat 1: Intro — Brand Reveal (660f @60fps = 11s) */}
        <TransitionSeries.Sequence durationInFrames={660}>
          <AbsoluteFill>
            <SceneBackdrop />
            <Sequence from={40}>
              <Audio src={staticFile("audio/beat1_intro.mp3")} />
            </Sequence>
            <FirstLight
              name="AURA"
              tagline="One academic platform. Every discipline. Maximum Aura."
              accent={ACCENT}
              ink={INK}
              background="transparent"
              fontFamily={mono.fontFamily}
              scale={1.35}
            />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 2: Intro — Value Prop (600f @60fps = 10s) */}
        <TransitionSeries.Sequence durationInFrames={600}>
          <AbsoluteFill>
            <Sequence from={25}>
              <Audio src={staticFile("audio/beat2_value.mp3")} />
            </Sequence>
            <SceneBackdrop />
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: "0 120px",
              }}
            >
              <KineticCenterBuild
                text="Level Up Akademik & Farm Aura"
                fontSize={80}
                fontWeight={700}
                color={INK}
              />
            </AbsoluteFill>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={pushThrough()}
          timing={linearTiming({ durationInFrames: 80 })}
        />

        {/* Beat 3: Live Demo 1 — Full-bleed crisp 1080p Landing, Demo Login, Dashboard & Aura Score */}
        <TransitionSeries.Sequence durationInFrames={2160}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat3_a_landing.mp3")} />
            </Sequence>
            <Sequence from={510}>
              <Audio src={staticFile("audio/beat3_b_dashboard.mp3")} />
            </Sequence>
            <Sequence from={1230}>
              <Audio src={staticFile("audio/beat3_c_score.mp3")} />
            </Sequence>
            <CameraZoom2D
              keyframes={[
                { at: 0, scale: 1.0, x: 0, y: 0 },
                { at: 300, scale: 1.05, x: 0, y: -2 },
                { at: 600, scale: 1.0, x: 0, y: 0 },
                { at: 1320, scale: 1.12, x: -4, y: 3 },
                { at: 2040, scale: 1.0, x: 0, y: 0 },
              ]}
            >
              <OffthreadVideo
                src={staticFile("recordings/clip1.mp4")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </CameraZoom2D>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 4: Live Demo 2 — Browser Window Frame: Tasks & Pomodoro Timer */}
        <TransitionSeries.Sequence durationInFrames={2040}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat4_a_tasks.mp3")} />
            </Sequence>
            <Sequence from={750}>
              <Audio src={staticFile("audio/beat4_b_timer.mp3")} />
            </Sequence>
            <SceneBackdrop />
            <BrowserWindowFrame url="https://aura-academic.onrender.com/#timer">
              <CameraZoom2D
                keyframes={[
                  { at: 0, scale: 1.0, x: 0, y: 0 },
                  { at: 480, scale: 1.06, x: -2, y: 1 },
                  { at: 960, scale: 1.14, x: -3, y: 0 },
                  { at: 1860, scale: 1.0, x: 0, y: 0 },
                ]}
              >
                <OffthreadVideo
                  src={staticFile("recordings/clip2.mp4")}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </CameraZoom2D>
            </BrowserWindowFrame>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 5: Live Demo 3 — Signature 3D Stage shot: Nilai IPS & Mata Kuliah */}
        <TransitionSeries.Sequence durationInFrames={2160}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat5_a_grades.mp3")} />
            </Sequence>
            <Sequence from={1140}>
              <Audio src={staticFile("audio/beat5_b_courses.mp3")} />
            </Sequence>
            <SceneBackdrop />
            <Stage
              contentSize={{ width: 1920, height: 1080 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.04 },
                { at: 260, x: 0.55, y: 0.45, zoom: 1.18 },
                { at: 620, x: 0.5, y: 0.5, zoom: 1.04 },
                { at: 840, x: 0.54, y: 0.44, zoom: 1.16 },
                { at: 1020, x: 0.5, y: 0.5, zoom: 1.04 },
              ]}
              shake={0.04}
            >
              <OffthreadVideo
                src={staticFile("recordings/clip3.mp4")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Stage>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 6: Live Demo 4 — Full-bleed crisp 1080p AI Eval, AI Chat (#ai) & Docs */}
        <TransitionSeries.Sequence durationInFrames={2520}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat6_a_eval.mp3")} />
            </Sequence>
            <Sequence from={720}>
              <Audio src={staticFile("audio/beat6_b_chat.mp3")} />
            </Sequence>
            <Sequence from={1740}>
              <Audio src={staticFile("audio/beat6_c_docs.mp3")} />
            </Sequence>
            <CameraZoom2D
              keyframes={[
                { at: 0, scale: 1.0, x: 0, y: 0 },
                { at: 500, scale: 1.06, x: -3, y: 2 },
                { at: 900, scale: 1.14, x: -4, y: -6 },
                { at: 1500, scale: 1.1, x: -3, y: -2 },
                { at: 2200, scale: 1.0, x: 0, y: 0 },
              ]}
            >
              <OffthreadVideo
                src={staticFile("recordings/clip4.mp4")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </CameraZoom2D>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 7: Live Demo 5 — Floating Card Inset: Admin Mode & Theme Switcher */}
        <TransitionSeries.Sequence durationInFrames={1680}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat7_a_admin.mp3")} />
            </Sequence>
            <Sequence from={900}>
              <Audio src={staticFile("audio/beat7_b_theme.mp3")} />
            </Sequence>
            <SceneBackdrop />
            <AbsoluteFill style={{ padding: "44px 64px" }}>
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 22,
                  overflow: "hidden",
                  border: "1px solid rgba(94, 106, 210, 0.35)",
                  boxShadow: "0 30px 90px rgba(0,0,0,0.7)",
                }}
              >
                <CameraZoom2D
                  keyframes={[
                    { at: 0, scale: 1.0, x: 0, y: 0 },
                    { at: 600, scale: 1.08, x: -2, y: 2 },
                    { at: 1400, scale: 1.02, x: 0, y: 0 },
                  ]}
                >
                  <OffthreadVideo
                    src={staticFile("recordings/clip5.mp4")}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </CameraZoom2D>
              </div>
            </AbsoluteFill>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={pushThrough()}
          timing={linearTiming({ durationInFrames: 80 })}
        />

        {/* Beat 8: Bridge to Code Architecture (420f @60fps = 7s) */}
        <TransitionSeries.Sequence durationInFrames={420}>
          <AbsoluteFill>
            <Sequence from={20}>
              <Audio src={staticFile("audio/beat8_bridge.mp3")} />
            </Sequence>
            <SceneBackdrop />
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: "0 120px",
              }}
            >
              <KineticCenterBuild
                text="Di Balik Layar Engine AI"
                fontSize={80}
                fontWeight={700}
                color={INK}
              />
            </AbsoluteFill>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={pushThrough()}
          timing={linearTiming({ durationInFrames: 80 })}
        />

        {/* Beat 9: Code Walkthrough — services/aiService.js (1680f @60fps = 28s) */}
        <TransitionSeries.Sequence durationInFrames={1680}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat9_code.mp3")} />
            </Sequence>
            <SceneBackdrop />
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <GlassCodeBlock
                title="services/aiService.js"
                code={AI_SERVICE_SNIPPET}
                width={1540}
                height={780}
                fontSize={22}
                glassColor="rgba(15, 16, 21, 0.86)"
                staggerFrames={10}
              />
            </AbsoluteFill>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 10: Outro — CTA (1272f @60fps = 21.2s) */}
        <TransitionSeries.Sequence durationInFrames={1272}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat10_outro.mp3")} />
            </Sequence>
            <CtaCollapseMark
              theme="dark"
              accent={ACCENT}
              ink={INK}
              background={BG}
              fontFamily={inter.fontFamily}
              scale={1.35}
              cta="Level up akademikmu sekarang"
              url="aura-academic.onrender.com"
              logo={
                <span
                  style={{
                    fontFamily: mono.fontFamily,
                    fontWeight: 700,
                    fontSize: 56,
                    letterSpacing: "0.08em",
                    color: INK,
                  }}
                >
                  AURA
                </span>
              }
            />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
}
