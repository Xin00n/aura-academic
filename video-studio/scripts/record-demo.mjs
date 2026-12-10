import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.AURA_URL || "http://localhost:3000";
const RAW_DIR = path.resolve(process.cwd(), "tmp-recordings");
const OUT_DIR = path.resolve(process.cwd(), "public/recordings");

fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function transcode60fps(inputWebm, outputMp4) {
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      inputWebm,
      "-r",
      "60",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "16",
      "-preset",
      "fast",
      "-an",
      outputMp4,
    ],
    { stdio: "inherit" }
  );
}

async function recordClip(browser, clipName, fn, contextOptions = {}) {
  const clipTmpDir = path.join(RAW_DIR, clipName);
  fs.mkdirSync(clipTmpDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: clipTmpDir,
      size: { width: 1280, height: 720 },
    },
    ...contextOptions,
  });

  const page = await context.newPage();
  const video = page.video();

  try {
    return await fn(page, context);
  } finally {
    await context.close();
    const webmPath = await video.path();
    const mp4Path = path.join(OUT_DIR, `${clipName}.mp4`);
    transcode60fps(webmPath, mp4Path);
    console.log(`Recorded & transcoded 60fps clip: ${mp4Path}`);
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const storageStatePath = path.join(RAW_DIR, "auth-state.json");

  try {
    // Clip 1: Landing -> Quick Demo Login -> Dashboard -> Aura Score
    await recordClip(browser, "clip1", async (page, context) => {
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await sleep(2200);

      // Smooth scroll landing slightly to show hero & simulator
      await page.evaluate(() => window.scrollTo({ top: 380, behavior: "smooth" }));
      await sleep(2200);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
      await sleep(1400);

      // Click visible Quick Demo Login (Galang) on landing page
      const demoBtn = page.locator('#landing-page-container button[onclick*="galang@aura.ac.id"]').first();
      await demoBtn.click();
      await page.waitForSelector("#app-container", { state: "visible", timeout: 15000 });
      await sleep(4500);

      // Open Aura Score breakdown
      await page.evaluate(() => App.navigate("score"));
      await sleep(5500);

      await context.storageState({ path: storageStatePath });
    });

    // Clip 2: Core features — Focus Timer Pomodoro, Tasks, Grades IPS
    await recordClip(
      browser,
      "clip2",
      async (page) => {
        await page.goto(`${BASE_URL}/#dashboard`, { waitUntil: "networkidle" });
        await page.waitForSelector("#app-container", { state: "visible", timeout: 15000 });
        await sleep(1500);

        // 1. Focus Timer Pomodoro
        await page.locator("#nav-timer").click();
        await page.waitForSelector("#timer-btn-start", { state: "visible", timeout: 10000 });
        await sleep(1800);
        await page.locator('button[onclick*="TimerView.setDuration(25)"]').click();
        await sleep(1000);
        await page.locator("#timer-btn-start").click();
        await sleep(4500);
        await page.locator("#timer-btn-pause").click();
        await sleep(1500);

        // 2. Tasks & Deadline Alert
        await page.locator("#nav-tasks").click();
        await sleep(4500);

        // 3. Kalkulator IPS & Standar Mutu
        await page.locator("#nav-grades").click();
        await sleep(5000);
      },
      { storageState: storageStatePath }
    );

    // Clip 3: AI Chat (#ai) E2E test + response verification + Aura Dashboard
    await recordClip(
      browser,
      "clip3",
      async (page) => {
        await page.goto(`${BASE_URL}/#ai`, { waitUntil: "networkidle" });
        await page.waitForSelector("#app-container", { state: "visible", timeout: 15000 });
        await sleep(2000);

        // Switch to AI Chat tab
        const chatTab = page.locator('button[onclick*="AiView.switchTab(\'chat\')"]');
        await chatTab.click();
        await page.waitForSelector("#aiChatInput", { state: "visible", timeout: 10000 });
        await sleep(1500);

        // Type and send a real prompt to verify AI Chat works
        const prompt = "Jelaskan konsep Polymorphism dan Inheritance dalam PBO Java";
        await page.locator("#aiChatInput").fill(prompt);
        await sleep(1000);
        await page.locator("#btnSendChat").click();

        // Wait for assistant reply inside #chat-scroll-area
        await page.waitForFunction(
          () => {
            const area = document.getElementById("chat-scroll-area");
            if (!area) return false;
            const text = area.innerText || "";
            return text.includes("Polymorphism") && text.length > 140;
          },
          { timeout: 30000 }
        );
        console.log("AI Chat E2E verification: PASSED (response rendered in #chat-scroll-area)");
        await sleep(6000);

        // Return to Dashboard to show updated state
        await page.locator("#nav-dashboard").click();
        await sleep(4500);
      },
      { storageState: storageStatePath }
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("record-demo failed:", err);
  process.exit(1);
});
