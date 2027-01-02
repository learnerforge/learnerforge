"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const site = path.join(__dirname, "..", "site");
const html = fs.readFileSync(path.join(site, "index.html"), "utf8");
const css = fs.readFileSync(path.join(site, "styles.css"), "utf8");
const js = fs.readFileSync(path.join(site, "script.js"), "utf8");

test("profile site contains semantic landmarks and a single primary heading", () => {
  assert.match(html, /<main id="main">/);
  assert.match(html, /<header class="site-header">/);
  assert.match(html, /<footer class="site-footer section-shell">/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
});

test("project filters have accessible button state and matching categories", () => {
  assert.match(html, /aria-pressed="true"/);
  assert.match(html, /data-filter="ai"/);
  assert.match(html, /data-filter="systems"/);
  assert.match(html, /data-filter="learning"/);
  assert.match(js, /setAttribute\("aria-pressed"/);
  assert.match(js, /card\.dataset\.category/);
});

test("motion has a reduced-motion fallback", () => {
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /@keyframes\s+orbit/);
  assert.match(css, /@keyframes\s+signal/);
});

test("the page is responsive and does not depend on third-party widgets", () => {
  assert.match(css, /@media \(max-width: 600px\)/);
  assert.doesNotMatch(html, /capsule-render|github-readme-stats|komarev|skillicons\.dev/);
  assert.doesNotMatch(html, /fonts\.googleapis\.com/);
});

test("private project source is not exposed in the public profile", () => {
  assert.doesNotMatch(html, /Regain|regain-apk/);
});

test("profile exposes evidence-labelled experience, research and education", () => {
  assert.match(html, /id="experience"/);
  assert.match(html, /VRITTIFY AI/);
  assert.match(html, /SELECTED CONTRIBUTOR/);
  assert.match(html, /APPROVED · UPCOMING/);
  assert.match(html, /id="research"/);
  assert.match(html, /No publication or acceptance is claimed/);
  assert.match(html, /Mahatma Gandhi Institute of Technology/);
});

test("profile links to the current portfolio repository and live site", () => {
  assert.match(html, /https:\/\/github\.com\/learnerforge\/portfolio-6606/);
  assert.match(html, /https:\/\/learnerforge\.github\.io\/portfolio-6606\//);
});

test("profile files contain valid newlines and current research link", () => {
  for (const content of [html, css, js]) assert.equal(content.includes("\\n"), false);
  assert.match(html, /https:\/\/github\.com\/learnerforge\/learnerforge\/blob\/main\/docs\/CAREER_AND_RESEARCH\.md/);
  assert.doesNotMatch(html, /research-paper---IIITH-2027/);
});
