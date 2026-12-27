// Headless verification. Usage: node scripts/verify.mjs [baseUrl] [outputDirectory]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";

const base = process.argv[2] ?? "http://127.0.0.1:4173/";
const output = process.argv[3] ?? "shots";
const exe = process.env.CHROME ?? "/usr/bin/google-chrome";
mkdirSync(output, { recursive: true });

const browser = await chromium.launch({
  executablePath: exe,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
});
const problems = [];

try {
  for (const vp of [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844, mobile: true },
    { name: "reduced", width: 1440, height: 900, reduced: true },
  ]) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: !!vp.mobile,
      hasTouch: !!vp.mobile,
      reducedMotion: vp.reduced ? "reduce" : "no-preference",
    });
    const page = await ctx.newPage();
    const analytics = [];
    page.on("console", m => {
      if (m.type() === "error") problems.push(vp.name + " console: " + m.text());
    });
    page.on("pageerror", e => problems.push(vp.name + " pageerror: " + e.message));
    page.on("response", r => {
      if (r.url().includes("/_vercel/insights/")) analytics.push({ url: r.url(), status: r.status() });
      if (r.status() >= 400) problems.push(vp.name + " HTTP " + r.status() + " " + r.url());
    });
    const response = await page.goto(base, { waitUntil: "networkidle" });
    await page.waitForSelector('#scene[data-ready="true"]', { state: "attached" });
    await page.waitForTimeout(1200);

    const info = await page.evaluate(() => ({
      title: document.title,
      heading: document.querySelector("h1")?.innerText,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      og: document.querySelector('meta[property="og:url"]')?.getAttribute("content"),
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute("content"),
      twitter: document.querySelector('meta[name="twitter:image"]')?.getAttribute("content"),
      companies: [...document.querySelectorAll("#companies h3")].map(e => e.textContent),
      products: [...document.querySelectorAll("#co-toolsyourway .product b")].map(e => e.textContent),
      slatora: document.querySelector("#co-slatora .co-desc")?.textContent,
      slatoraLink: document.querySelector("#co-slatora .co-link")?.getAttribute("href"),
      placeholder: /placeholder/i.test(document.body.innerText),
      overflow: document.documentElement.scrollWidth > innerWidth,
      paused: document.body.classList.contains("paused"),
    }));
    assert.equal(response?.status(), 200);
    assert.equal(info.canonical, "https://anythinkai.com/");
    assert.deepEqual(info.companies, ["Toolsyourway", "SlatoraEdits", "Slatora"]);
    assert.equal(info.slatora, "The Creative Intelligence Platform");
    assert.equal(info.placeholder, false);
    assert.equal(info.overflow, false);

    if (vp.reduced) {
      assert.equal(info.paused, true);
      const animations = await page.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length);
      assert.equal(animations, 0);
    } else {
      await page.screenshot({ path: output + "/" + vp.name + ".png" });
      await page.locator(".motion-toggle").click();
      assert.equal(await page.locator(".motion-toggle").getAttribute("aria-pressed"), "true");
      await page.locator(".motion-toggle").click();
      assert.equal(await page.locator(".motion-toggle").getAttribute("aria-pressed"), "false");

      if (vp.mobile) {
        await page.locator(".menu").click();
        assert.equal(await page.locator(".links").isVisible(), true);
        await page.locator('.links a[href="#companies"]').click();
        assert.equal(await page.locator(".links").isVisible(), false);
      }
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 450) {
          scrollTo({ top: y, behavior: "instant" });
          await new Promise(r => setTimeout(r, 70));
        }
        document.querySelectorAll("img").forEach(img => { img.loading = "eager"; });
      });
      await page.waitForTimeout(1000);
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(500);
      await page.screenshot({ path: output + "/" + vp.name + "-full.png", fullPage: true });

      await page.locator(".cap-tab").nth(2).click();
      assert.equal(await page.locator("#cap-panel h3").textContent(), "Creative technology and production");
      await page.locator('[data-topic="Slatora"]').click();
      assert.match(await page.locator("#contact-mail").getAttribute("href") ?? "", /Slatora/);
      const broken = await page.evaluate(() => [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src));
      assert.deepEqual(broken, []);
    }
    console.log(JSON.stringify({ viewport: vp.name, status: response?.status(), ...info, analytics }));
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log("Problems:", problems.length ? problems : "none");
if (problems.length) process.exitCode = 1;
