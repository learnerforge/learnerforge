"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8").replace(/\r\n/g, "\n");

test("README keeps exactly one ordered live-activity block", () => {
  const start = "<!-- LIVE_ACTIVITY_START -->";
  const end = "<!-- LIVE_ACTIVITY_END -->";
  assert.equal(readme.split(start).length - 1, 1);
  assert.equal(readme.split(end).length - 1, 1);
  assert.ok(readme.indexOf(start) < readme.indexOf(end));
  assert.match(readme, /<!-- LIVE_ACTIVITY_START -->\n## Current activity/);
  assert.match(readme, /<!-- LIVE_ACTIVITY_END -->\n\n---\n\n## Links and records/);
});

test("README uses self-hosted animated assets for both themes", () => {
  for (const name of [
    "profile-header-dark.svg",
    "profile-header-light.svg",
    "divider-dark.svg",
    "divider-light.svg",
  ]) {
    assert.ok(readme.includes("assets/" + name), "README does not reference " + name);
    assert.ok(fs.existsSync(path.join(root, "assets", name)), "Missing asset file: " + name);
  }
  assert.ok(readme.includes("<picture>"));
  assert.match(readme, /media="\(prefers-color-scheme: dark\)"/);
  assert.match(readme, /media="\(prefers-color-scheme: light\)"/);
  assert.doesNotMatch(readme, /capsule-render|readme-typing-svg|github-readme-stats|komarev|skillicons\.dev|fonts\.googleapis\.com/);
});

test("all relative README links and asset sources resolve to repository files", () => {
  const targets = [];
  for (const match of readme.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) targets.push(match[1]);
  for (const match of readme.matchAll(/(?:src|srcset|href)="([^"]+)"/g)) targets.push(match[1]);
  const relative = [...new Set(targets.filter((target) => !/^(?:https?:|mailto:|#)/i.test(target)))];
  assert.ok(relative.length > 0);
  for (const target of relative) {
    const file = target.split("#")[0].split("?")[0];
    assert.ok(fs.existsSync(path.join(root, file)), "Missing relative README target: " + target);
  }
});

test("README links verified public projects, demos and records", () => {
  for (const url of [
    "https://learnerforge.github.io/portfolio-6606/",
    "https://learnerforge.github.io/learnerforge/",
    "https://www.linkedin.com/in/ganesh-bakkera-898a0331b",
    "mailto:bakkeraganesh@gmail.com",
    "https://github.com/learnerforge",
    "https://github.com/learnerforge?tab=repositories",
    "https://github.com/learnerforge/push-to-github",
    "https://github.com/learnerforge/OPP-Track",
    "https://opp-track.vercel.app/",
    "https://github.com/learnerforge/Anime-AI",
    "https://github.com/learnerforge/portfolio-6606",
    "https://github.com/learnerforge/AI-GitHub-Repository-Analyzer",
    "https://learnerforge.github.io/AI-GitHub-Repository-Analyzer/",
    "https://github.com/learnerforge/My-Github-GATE-2027",
    "https://github.com/learnerforge/Remote_Mouse",
    "https://github.com/learnerforge/Roadmaps-generator",
    "https://github.com/learnerforge/portfolio-6606/blob/main/docs/developer-profile/CAREER_AND_ACTIVITY_TIMELINE.md",
    "https://github.com/learnerforge/portfolio-6606/blob/main/docs/PORTFOLIO_FRONTEND_BACKEND_AUDIT.md",
  ]) {
    assert.ok(readme.includes(url), "README is missing link: " + url);
  }
});

test("README does not contain known dead links or escaped-newline artifacts", () => {
  const backslashN = String.fromCharCode(92) + "n";
  assert.equal(readme.includes(backslashN), false);
  for (const dead of [
    "github.com/learnerforge/PathForge-AI",
    "github.com/learnerforge/AI-Repository-Analyzer",
    "github.com/learnerforge/research-paper---IIITH-2027",
    "github.com/learnerforge/regain-apk",
  ]) {
    assert.equal(readme.includes(dead), false, "README still contains dead link: " + dead);
  }
});

test("README preserves evidence boundaries", () => {
  assert.match(readme, /no publication, submission or acceptance is claimed/i);
  assert.match(readme, /Selected contributor; merged contributions not claimed without PR or commit evidence/);
  assert.match(readme, /upcoming, not yet completed/);
  assert.match(readme, /Offer and experience letters are private employment records and are not published/);
});
