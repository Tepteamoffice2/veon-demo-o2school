// Key-scenario checks for the demo homepage (Playwright from ~/.veon/tools, system Chrome).
// Usage: node tests/e2e.mjs [url]   (default http://localhost:4321/)
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
const require = createRequire(path.join(os.homedir(), ".veon", "tools", "package.json"));
const { chromium } = require("playwright");
const url = process.argv[2] || "http://localhost:4321/";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
let fail = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"} ${m}`); if (!c) fail++; };

for (const w of [320, 375, 390, 768, 1024, 1440]) {
  const p = await browser.newPage({ viewport: { width: w, height: w < 600 ? 844 : 900 } });
  await p.goto(url, { waitUntil: "networkidle" });
  const r = await p.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const over = [...document.querySelectorAll("body *")].filter((e) => {
      const b = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      if (!b.width || cs.position === "fixed" || e.closest(".loc__tabs, .future-link__note, .visually-hidden, details:not([open]) > :not(summary), .hero__photo, [inert]")) return false;
      return b.right > W + 1 || b.left < -1;
    }).map((e) => e.tagName + "." + e.className).slice(0, 5);
    const small = [...document.querySelectorAll("a[href], button, summary, .future-link")].filter((e) => {
      const b = e.getBoundingClientRect(); if (!b.width || e.closest(".visually-hidden, [inert], .skip-link, details:not([open]) > :not(summary)")) return false;
      return b.height < 44 && getComputedStyle(e).display !== "inline";
    }).map((e) => (e.textContent || "").trim().slice(0, 30)).slice(0, 5);
    const fold = (sel) => { const e = document.querySelector(sel); const b = e.getBoundingClientRect(); return b.bottom <= innerHeight && b.top >= 0; };
    const tabsOut = [...document.querySelectorAll(".loc__tab")].filter((t) => { const b = t.getBoundingClientRect(); return b.left < 0 || b.right > W; }).map((t) => t.textContent.trim());
    return { sw: document.documentElement.scrollWidth, W, over, small, tabsOut, cta: fold(".hero__cta"), tel: fold(".hero__phone a") || fold(".site-header__call") };
  });
  ok(!r.tabsOut.length, `${w}px all location tabs inside the screen ${r.tabsOut.join(", ")}`);
  ok(r.sw <= r.W, `${w}px no horizontal scroll (scrollWidth ${r.sw}/${r.W})`);
  ok(!r.over.length, `${w}px nothing outside the screen ${r.over.join(", ")}`);
  ok(!r.small.length, `${w}px tap targets >= 44px ${r.small.join(" | ")}`);
  ok(r.cta && r.tel, `${w}px CTA and phone on the first screen`);
  await p.close();
}

// Scenario S4 on 390: menu -> locations -> switch tab -> tel
{
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(url, { waitUntil: "networkidle" });
  await p.click(".menu summary");
  await p.click(".menu__panel a[href='#locations']");
  await p.waitForTimeout(800);
  ok(!(await p.evaluate(() => document.querySelector("[data-menu]").open)), "menu closes after an anchor");
  await p.click("#tab-vynnyky");
  await p.waitForTimeout(400);
  const price = await p.evaluate(() => document.querySelector("#panel-vynnyky[data-active=true] .loc__amount")?.textContent);
  ok(price === "$430", `Vynnyky tab shows $430 (${price})`);
  await p.keyboard.press("ArrowLeft");
  ok(await p.evaluate(() => document.activeElement?.id === "tab-kvitky"), "arrow keys move between tabs");
  const tel = await p.getAttribute("#panel-kvitky .loc__call", "href");
  ok(tel === "tel:+380679905050", "call button in the location panel is tel:");
  await p.evaluate(() => window.scrollTo(0, document.getElementById("day").offsetTop));
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelector("[data-mbar]").classList.contains("is-on")), "bottom bar shown after the hero");
  await p.evaluate(() => document.getElementById("admission").scrollIntoView());
  await p.waitForTimeout(500);
  ok(!(await p.evaluate(() => document.querySelector("[data-mbar]").classList.contains("is-on"))), "bottom bar hidden at admission");
  await p.close();
}

// Links: only anchors, tel, mailto, confirmed socials and maps; nothing to the old domains
{
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(url, { waitUntil: "networkidle" });
  const hrefs = await p.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
  const bad = hrefs.filter((h) => !/^(#[a-z]|tel:\+380679905050$|mailto:hello@o2school\.com\.ua$|https:\/\/www\.(instagram\.com\/o2school\.ua\/|facebook\.com\/bilingual\.stem\.school\/|youtube\.com\/@o2schoolua|google\.com\/maps\/search\/))/.test(h));
  ok(!bad.length, `allowed links only ${bad.join(" ")}`);
  const ids = await p.$$eval("a[href^='#']", (as) => as.map((a) => a.getAttribute("href")).filter((h) => !document.querySelector(h)));
  ok(!ids.length, `all anchors resolve ${ids.join(" ")}`);
  const h1 = await p.$$eval("h1", (h) => h.map((x) => x.textContent.replace(/\s+/g, " ").trim()));
  ok(h1.length === 1 && h1[0] === "Білінгвальна школа повного дня у Львові", "exactly one H1 with the concept text");
  const lem = await p.evaluate(() => ({ dl: !!document.querySelector("#panel-lemkivska .loc__others"), note: document.querySelector("#panel-lemkivska .loc__others-note")?.textContent || "" }));
  ok(!lem.dl && lem.note.includes("уточнюйте"), "Lemkivska: no unconfirmed preschool/nursery prices (I-008)");
  ok(hrefs.includes("#activities"), "menu has the activities anchor (S5)");
  const order = await p.$$eval("main > section, body > footer", (s) => s.map((x) => x.id).join(","));
  ok(order === "hero,trust,program,path,day,locations,activities,admission,contacts", `section order ${order}`);
  await p.close();
}

// No JS: content visible, four price panels listed; reduced motion: nothing hidden
{
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await p.goto(url);
  const vis = await p.evaluate(() => [...document.querySelectorAll(".loc__panel")].filter((e) => getComputedStyle(e).visibility === "visible").length);
  ok(vis === 4, `no JS: 4 location panels visible (${vis})`);
  const hidden = await p.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((e) => getComputedStyle(e).opacity !== "1").length);
  ok(hidden === 0, "no JS: reveal content visible");
  await ctx.close();
  const ctx2 = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  await p2.goto(url, { waitUntil: "networkidle" });
  const h2 = await p2.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((e) => getComputedStyle(e).opacity !== "1").length);
  const echo = await p2.evaluate(() => getComputedStyle(document.querySelector(".hero__echo")).animationName);
  ok(h2 === 0 && echo === "none", "reduced motion: everything visible, echo not animated");
  await ctx2.close();
}
await browser.close();
console.log(fail ? `RESULT: FAIL (${fail})` : "RESULT: PASS");
process.exit(fail ? 1 : 0);
