import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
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

const AURA_SCORE_SNIPPET = `// controllers/scoreController.js — 4-Dimension Aura Score Engine
function calculateUserAuraScore(userId) {
  // 1. Task Completion & On-Time Rate (30%)
  const completionRatio = (completedCount / tasks.length) * 100;
  const punctualityRatio = (onTimeCount / Math.max(1, completedCount)) * 100;
  const taskScore = Math.max(0, Math.min(100,
    Math.round((completionRatio * 0.6 + punctualityRatio * 0.4) - overduePenalty)
  ));

  // 2. Academic Goals Progress (20%) & 3. Study Consistency (25%)
  const studyScore = Math.min(100, Math.round((totalWeeklyMinutes / 150) * 100));

  // 4. Weighted Final Aura Score (Tasks 30% + Goals 20% + Study 25% + Grades 25%)
  const totalAura = Math.round(
    taskScore * 0.30 + goalScore * 0.20 + studyScore * 0.25 + gradeScore * 0.25
  );
  return { skor: totalAura, breakdown: { taskScore, goalScore, studyScore, gradeScore } };
}`;

export const meta = {
  durationInFrames: 7200,
  fps: 60,
  width: 1280,
  height: 720,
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
        {/* Beat 1: Intro — Brand Reveal (180f @30fps -> 360f @60fps) */}
        <TransitionSeries.Sequence durationInFrames={360}>
          <FirstLight
            name="AURA"
            tagline="One academic platform. Every discipline. Maximum Aura."
            accent={ACCENT}
            ink={INK}
            background={BG}
            fontFamily={mono.fontFamily}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 2: Intro — Value Prop (210f @30fps -> 420f @60fps) */}
        <TransitionSeries.Sequence durationInFrames={420}>
          <AbsoluteFill>
            <SceneBackdrop />
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: "0 80px",
              }}
            >
              <KineticCenterBuild
                text="Level Up Akademik & Farm Aura"
                fontSize={58}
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

        {/* Beat 3: Code Walkthrough (540f @30fps -> 1080f @60fps) */}
        <TransitionSeries.Sequence durationInFrames={1080}>
          <AbsoluteFill>
            <SceneBackdrop />
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <GlassCodeBlock
                title="controllers/scoreController.js"
                code={AURA_SCORE_SNIPPET}
                width={1080}
                height={560}
                fontSize={16}
                glassColor="rgba(15, 16, 21, 0.82)"
                staggerFrames={10}
              />
            </AbsoluteFill>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={pushThrough()}
          timing={linearTiming({ durationInFrames: 80 })}
        />

        {/* Beat 4: Live Demo 1 — Auth & Dashboard + Aura Score (840f @30fps -> 1680f @60fps) */}
        <TransitionSeries.Sequence durationInFrames={1680}>
          <AbsoluteFill>
            <SceneBackdrop />
            <Stage
              contentSize={{ width: 1280, height: 720 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.0 },
                { at: 120, x: 0.5, y: 0.35, zoom: 1.12 },
                { at: 320, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 560, x: 0.72, y: 0.32, zoom: 1.24 },
                { at: 780, x: 0.5, y: 0.5, zoom: 1.04 },
              ]}
              shake={0.05}
            >
              <OffthreadVideo
                src={staticFile("recordings/clip1.mp4")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Stage>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 5: Live Demo 2 — Pomodoro Timer, Tasks & Kalkulator IPS (900f @30fps -> 1800f @60fps) */}
        <TransitionSeries.Sequence durationInFrames={1800}>
          <AbsoluteFill>
            <SceneBackdrop />
            <Stage
              contentSize={{ width: 1280, height: 720 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 180, x: 0.55, y: 0.45, zoom: 1.25 },
                { at: 450, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 660, x: 0.52, y: 0.42, zoom: 1.18 },
                { at: 860, x: 0.5, y: 0.5, zoom: 1.02 },
              ]}
              shake={0.05}
            >
              <OffthreadVideo
                src={staticFile("recordings/clip2.mp4")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Stage>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 6: Live Demo 3 — AI Chat (#ai) Test & Aura Farming (900f @30fps -> 1800f @60fps) */}
        <TransitionSeries.Sequence durationInFrames={1800}>
          <AbsoluteFill>
            <SceneBackdrop />
            <Stage
              contentSize={{ width: 1280, height: 720 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 160, x: 0.56, y: 0.72, zoom: 1.24 },
                { at: 420, x: 0.56, y: 0.48, zoom: 1.2 },
                { at: 720, x: 0.5, y: 0.5, zoom: 1.02 },
              ]}
              shake={0.05}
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

        {/* Beat 7: Outro — CTA (294f @30fps -> 588f @60fps) */}
        <TransitionSeries.Sequence durationInFrames={588}>
          <CtaCollapseMark
            theme="dark"
            accent={ACCENT}
            ink={INK}
            background={BG}
            fontFamily={inter.fontFamily}
            cta="Level up akademikmu sekarang"
            url="aura-academic.onrender.com"
            logo={
              <span
                style={{
                  fontFamily: mono.fontFamily,
                  fontWeight: 700,
                  fontSize: 44,
                  letterSpacing: "0.08em",
                  color: INK,
                }}
              >
                AURA
              </span>
            }
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
}
