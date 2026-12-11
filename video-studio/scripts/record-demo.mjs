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
      "12",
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
    viewport: { width: 1920, height: 1080 },
    recordVideo: {
      dir: clipTmpDir,
      size: { width: 1920, height: 1080 },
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
  const studentStatePath = path.join(RAW_DIR, "student-state.json");

  try {
    // Clip 1 (~36s): Landing -> Quick Demo Login -> Dashboard -> Aura Score 4 Dimensi
    await recordClip(browser, "clip1", async (page, context) => {
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await sleep(3000);

      await page.evaluate(() => window.scrollTo({ top: 450, behavior: "smooth" }));
      await sleep(3000);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
      await sleep(2000);

      const demoBtn = page.locator('#landing-page-container button[onclick*="galang@aura.ac.id"]').first();
      await demoBtn.click();
      await page.waitForSelector("#app-container", { state: "visible", timeout: 15000 });
      await sleep(7500);

      await page.evaluate(() => window.scrollTo({ top: 260, behavior: "smooth" }));
      await sleep(4500);

      await page.evaluate(() => App.navigate("score"));
      await sleep(8500);
      await page.evaluate(() => window.scrollTo({ top: 240, behavior: "smooth" }));
      await sleep(5000);

      await context.storageState({ path: studentStatePath });
    });

    // Clip 2 (~34s): Tugas & Deadline + Focus Timer Pomodoro
    await recordClip(
      browser,
      "clip2",
      async (page) => {
        await page.goto(`${BASE_URL}/#tasks`, { waitUntil: "networkidle" });
        await page.waitForSelector("#app-container", { state: "visible", timeout: 15000 });
        await sleep(6000);

        await page.evaluate(() => window.scrollTo({ top: 240, behavior: "smooth" }));
        await sleep(5500);

        await page.locator("#nav-timer").click();
        await page.waitForSelector("#timer-btn-start", { state: "visible", timeout: 10000 });
        await sleep(3000);

        await page.locator('button[onclick*="TimerView.setDuration(25)"]').click();
        await sleep(2000);
        await page.locator("#timer-btn-start").click();
        await sleep(8000);
        await page.locator("#timer-btn-pause").click();
        await sleep(5000);
      },
      { storageState: studentStatePath }
    );

    // Clip 3 (~36s): Nilai & Evaluasi IPS + Mata Kuliah & Jadwal
    await recordClip(
      browser,
      "clip3",
      async (page) => {
        await page.goto(`${BASE_URL}/#grades`, { waitUntil: "networkidle" });
        await page.waitForSelector("#app-container", { state: "visible", timeout: 15000 });
        await sleep(7000);

        await page.evaluate(() => window.scrollTo({ top: 320, behavior: "smooth" }));
        await sleep(7000);
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
        await sleep(4000);

        await page.locator("#nav-courses").click();
        await sleep(8000);
        await page.evaluate(() => window.scrollTo({ top: 260, behavior: "smooth" }));
        await sleep(6000);
      },
      { storageState: studentStatePath }
    );

    // Clip 4 (~42s): Diagnosis AI (Evaluasi + AI Chat #ai E2E test) + Docs/ERD
    await recordClip(
      browser,
      "clip4",
      async (page) => {
        await page.goto(`${BASE_URL}/#ai`, { waitUntil: "networkidle" });
        await page.waitForSelector("#app-container", { state: "visible", timeout: 15000 });
        await sleep(4500);

        // Trigger AI Evaluation if button visible
        const evalBtn = page.locator("#btn-generate-ai");
        if (await evalBtn.isVisible().catch(() => false)) {
          await evalBtn.click();
          await sleep(4500);
        }

        // Switch to AI Chat tab
        const chatTab = page.locator('button[onclick*="AiView.switchTab(\'chat\')"]');
        await chatTab.click();
        await page.waitForSelector("#aiChatInput", { state: "visible", timeout: 10000 });
        await sleep(2500);

        const prompt = "Jelaskan konsep Polymorphism dan Inheritance dalam PBO Java";
        await page.locator("#aiChatInput").fill(prompt);
        await sleep(1500);
        await page.locator("#btnSendChat").click();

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
        await sleep(9000);

        // Show Diagram ERD & Proposal (#nav-docs)
        await page.locator("#nav-docs").click();
        await sleep(7000);
        await page.evaluate(() => window.scrollTo({ top: 300, behavior: "smooth" }));
        await sleep(5000);
      },
      { storageState: studentStatePath }
    );

    // Clip 5 (~28s): Admin Mode + Theme Switcher
    await recordClip(browser, "clip5", async (page) => {
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await sleep(1500);

      await page.evaluate(() => App.quickDemoLogin("admin@aura.ac.id"));
      await page.waitForSelector("#app-container", { state: "visible", timeout: 15000 });
      await sleep(7500);

      const sysBtn = page.locator("#nav-admin-system");
      if (await sysBtn.isVisible().catch(() => false)) {
        await sysBtn.click();
        await sleep(7500);
      }

      // Cycle theme if theme button exists
      const themeBtn = page.locator('button[onclick*="ThemeController"]').first();
      if (await themeBtn.isVisible().catch(() => false)) {
        await themeBtn.click();
        await sleep(3000);
      } else {
        await sleep(3000);
      }
      await sleep(4000);
    });
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("record-demo failed:", err);
  process.exit(1);
});
