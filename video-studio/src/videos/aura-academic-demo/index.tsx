import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from "remotion";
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

        {/* Beat 3: Live Demo 1 — Landing, Demo Login, Dashboard & Aura Score (2160f @60fps = 36s) */}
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
            <SceneBackdrop />
            <Stage
              contentSize={{ width: 1280, height: 720 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.0 },
                { at: 180, x: 0.5, y: 0.42, zoom: 1.12 },
                { at: 420, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 720, x: 0.72, y: 0.34, zoom: 1.22 },
                { at: 1020, x: 0.5, y: 0.5, zoom: 1.03 },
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

        {/* Beat 4: Live Demo 2 — Tugas & Deadline + Focus Timer Pomodoro (2040f @60fps = 34s) */}
        <TransitionSeries.Sequence durationInFrames={2040}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat4_a_tasks.mp3")} />
            </Sequence>
            <Sequence from={750}>
              <Audio src={staticFile("audio/beat4_b_timer.mp3")} />
            </Sequence>
            <SceneBackdrop />
            <Stage
              contentSize={{ width: 1280, height: 720 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 240, x: 0.54, y: 0.44, zoom: 1.16 },
                { at: 540, x: 0.56, y: 0.48, zoom: 1.24 },
                { at: 860, x: 0.5, y: 0.5, zoom: 1.03 },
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

        {/* Beat 5: Live Demo 3 — Nilai & Kalkulator IPS + Mata Kuliah & Jadwal (2160f @60fps = 36s) */}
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
              contentSize={{ width: 1280, height: 720 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 260, x: 0.55, y: 0.45, zoom: 1.18 },
                { at: 620, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 840, x: 0.54, y: 0.44, zoom: 1.15 },
                { at: 1020, x: 0.5, y: 0.5, zoom: 1.02 },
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

        {/* Beat 6: Live Demo 4 — Diagnosis AI, AI Chat (#ai) & Diagram ERD/Docs (2520f @60fps = 42s) */}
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
            <SceneBackdrop />
            <Stage
              contentSize={{ width: 1280, height: 720 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 220, x: 0.56, y: 0.44, zoom: 1.18 },
                { at: 520, x: 0.56, y: 0.68, zoom: 1.24 },
                { at: 860, x: 0.56, y: 0.48, zoom: 1.18 },
                { at: 1140, x: 0.5, y: 0.5, zoom: 1.03 },
              ]}
              shake={0.05}
            >
              <OffthreadVideo
                src={staticFile("recordings/clip4.mp4")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Stage>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={focusPull()}
          timing={linearTiming({ durationInFrames: 92 })}
        />

        {/* Beat 7: Live Demo 5 — Admin Mode & Theme Switcher (1680f @60fps = 28s) */}
        <TransitionSeries.Sequence durationInFrames={1680}>
          <AbsoluteFill>
            <Sequence from={30}>
              <Audio src={staticFile("audio/beat7_a_admin.mp3")} />
            </Sequence>
            <Sequence from={900}>
              <Audio src={staticFile("audio/beat7_b_theme.mp3")} />
            </Sequence>
            <SceneBackdrop />
            <Stage
              contentSize={{ width: 1280, height: 720 }}
              moves={[
                { at: 0, x: 0.5, y: 0.5, zoom: 1.02 },
                { at: 240, x: 0.52, y: 0.42, zoom: 1.16 },
                { at: 580, x: 0.5, y: 0.5, zoom: 1.03 },
              ]}
              shake={0.05}
            >
              <OffthreadVideo
                src={staticFile("recordings/clip5.mp4")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Stage>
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
                padding: "0 80px",
              }}
            >
              <KineticCenterBuild
                text="Di Balik Layar Engine AI"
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
                width={1080}
                height={560}
                fontSize={16}
                glassColor="rgba(15, 16, 21, 0.84)"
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
          </AbsoluteFill>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
}
