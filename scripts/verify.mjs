// Headless verification: console errors, layout overflow, screenshots. Usage: node scripts/verify.mjs [baseUrl]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://127.0.0.1:4173/";
const exe = process.env.CHROME ?? "/usr/bin/google-chrome";
mkdirSync("shots", { recursive: true });

const SCENES = ["prelude","thinker","career-start","cignex","reports","projects","parallel-us","made-with-ai","copilot","creative-intelligence","studio","friday","builder","gift","contact"];
const SHOT = {};

const browser = await chromium.launch({ executablePath: exe, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--no-sandbox"] });
const problems = [];
for (const vp of [{ name: "desktop", width: 1440, height: 900 }, { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor ?? 1 });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") problems.push(`[${vp.name}] console: ${m.text()}`); });
  page.on("pageerror", (e) => problems.push(`[${vp.name}] pageerror: ${e.message}`));
  page.on("response", (res) => { if (res.status() >= 400) problems.push("[" + vp.name + "] HTTP " + res.status() + " " + res.url()); });
  page.on("requestfailed", (rq) => problems.push("[" + vp.name + "] failed " + rq.url()));
  for (const id of SCENES) {
    await page.goto(base + "#" + id, { waitUntil: "networkidle" });
    await page.waitForTimeout(id === "parallel-us" ? 6000 : id === "prelude" ? 3000 : 2600);
    if (id === "friday") { for (let i = 0; i < 3; i++) { await page.locator("button[aria-label*='orb, state']").click(); await page.waitForTimeout(500); } await page.waitForTimeout(900); }
    if (id === "career-start") { await page.locator("button[aria-label^='2013']").click(); await page.waitForTimeout(1000); }
    if (id === "cignex") { await page.locator("ol[aria-label^='Roles'] button").last().click(); await page.waitForTimeout(1600); }
    if (id === "reports") { await page.locator("[role=tab]", { hasText: "Power BI" }).click(); await page.waitForTimeout(1500); }
    if (id === "parallel-us") { await page.locator("ul[aria-label^='Snapshots'] button").nth(2).click(); await page.waitForTimeout(1200); }
    if (id === "projects") { const b = page.locator("ul button[aria-pressed]"); await b.nth(0).click(); await b.nth(1).click(); await page.waitForTimeout(1400); }
    if (id === "made-with-ai") { await page.locator("ol button[aria-pressed]").nth(1).click(); await page.waitForTimeout(1100); }
    if (id === "studio") { const t = page.locator("ul[aria-label='Takes'] button"); await t.nth(1).click(); await page.waitForTimeout(1300); await page.locator("button[aria-label^='Next take']").click(); await page.waitForTimeout(1300); await page.keyboard.press("ArrowRight"); await page.waitForTimeout(1300); const pressed = await page.locator("ul[aria-label='Takes'] button[aria-pressed=true]").getAttribute("aria-label"); const h = await page.evaluate(() => location.hash); console.log(vp.name, "reel take after click+key:", pressed, h); if (h !== "#studio") problems.push("[" + vp.name + "] arrow in reel left the scene"); }
    if (id === "gift") { await page.locator("#gift-box").click({ force: true }); await page.waitForTimeout(2000); const href = await page.locator("a[download]").first().getAttribute("href"); const st = await page.evaluate(async (u) => { const r = await fetch(u, { method: "HEAD" }); return r.status + " " + r.headers.get("content-length"); }, href); console.log(vp.name, "gift download:", href, st); if (!st.startsWith("200")) problems.push("zip " + st); const chips = await page.locator("ul[aria-label^='The ten skills'] li").count(); if (chips !== 10) problems.push("chips " + chips); }
    if (id === "copilot") { const c = page.locator("ol[aria-label='How it works'] button"); for (let i = 0; i < 3; i++) { await c.nth(i).click(); await page.waitForTimeout(500); } await page.waitForTimeout(1500); }
    const m = await page.evaluate(() => {
      const W = innerWidth, H = innerHeight;
      const live = document.querySelector("main > div:not([inert])");
      const bad = [];
      live?.querySelectorAll("h1,h2,p,button,a,input,label,li span").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        const cs = getComputedStyle(el); if (cs.visibility === "hidden" || +cs.opacity === 0) return;
        if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) bad.push(`${el.tagName} "${(el.textContent || "").trim().slice(0, 40)}" [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`);
      });
      document.querySelectorAll("header button").forEach((el) => { const r = el.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > W + 1)) bad.push("HEADER " + (el.textContent || "").trim()); });
      const canvas = !!document.querySelector("canvas[aria-hidden='true']") && !!document.querySelector(".fixed.inset-0.z-0 canvas");
      return { scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight, W, H, bad: bad.slice(0, 8), webgl: canvas };
    });
    if (m.scrollW > m.W || m.scrollH > m.H) problems.push(`[${vp.name}] #${id} page scrolls: ${m.scrollW}x${m.scrollH}`);
    if (m.bad.length) problems.push(`[${vp.name}] #${id} out of viewport: ${m.bad.join(" | ")}`);
    const file = vp.name === "desktop" && SHOT[id] ? `shots/${SHOT[id]}.png` : `shots/${vp.name}-${id}.png`;
    await page.screenshot({ path: file });
    console.log(vp.name, id, "webgl:", m.webgl, "->", file);
  }
  // navigation checks: arrow keys, back/forward, wordmark
  await page.goto(base + "#thinker", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.keyboard.press("ArrowRight"); await page.waitForTimeout(400);
  const afterArrow = await page.evaluate(() => location.hash);
  await page.goBack(); await page.waitForTimeout(400);
  const afterBack = await page.evaluate(() => location.hash);
  await page.goto(base + "#builder"); await page.waitForTimeout(800);
  await page.locator("header button").first().click(); await page.waitForTimeout(400);
  const afterLogo = await page.evaluate(() => location.hash);
  await page.locator("header button", { hasText: "Index" }).click(); await page.waitForTimeout(500);
  const idx = await page.locator("[role=dialog] ol li").count();
  console.log(vp.name, "nav:", { afterArrow, afterBack, afterLogo, indexItems: idx });
  await ctx.close();
}
// reduced-motion still film
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") problems.push(`[reduced] console: ${m.text()}`); });
  page.on("pageerror", (e) => problems.push(`[reduced] pageerror: ${e.message}`));
  for (const id of ["thinker", "career-start", "parallel-us", "studio", "friday", "builder", "gift"]) {
    await page.goto(base + "#" + id, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const hasGL = await page.evaluate(() => !!document.querySelector(".fixed.inset-0.z-0 canvas"));
    await page.screenshot({ path: `shots/reduced-${id}.png` });
    console.log("reduced", id, "webgl canvas:", hasGL);
  }
  await ctx.close();
}
await browser.close();
console.log(problems.length ? "PROBLEMS:\n" + problems.join("\n") : "NO PROBLEMS");
