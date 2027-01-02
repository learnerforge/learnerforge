"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ASSET_DIR, THEMES, buildAssets, checkAssets } = require("../scripts/generate-profile-assets.js");

test("committed profile assets match the generator output", () => {
  assert.deepEqual(checkAssets(), []);
  for (const name of Object.keys(buildAssets())) {
    assert.ok(fs.existsSync(path.join(ASSET_DIR, name)), "Missing asset: " + name);
  }
});

test("generated SVGs are self-contained and avoid third-party dependencies", () => {
  for (const [name, svg] of Object.entries(buildAssets())) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, name);
    assert.match(svg, /<\/svg>\s*$/, name);
    assert.doesNotMatch(svg, /<script\b/i, name);
    assert.doesNotMatch(svg, /<foreignObject\b/i, name);
    assert.doesNotMatch(svg, /(?:href|src)\s*=\s*["']https?:/i, name);
    assert.doesNotMatch(svg, /@import|url\(\s*["']?https?:/i, name);
    assert.doesNotMatch(svg, /fonts\.googleapis|fonts\.gstatic/i, name);
  }
});

test("header assets contain accessible titles, animation and reduced-motion fallback", () => {
  const assets = buildAssets();
  for (const theme of Object.keys(THEMES)) {
    const svg = assets["profile-header-" + theme + ".svg"];
    assert.match(svg, /<title id="title">Ganesh Bakkera/);
    assert.match(svg, /<desc id="desc">/);
    assert.match(svg, /@keyframes orbit/);
    assert.match(svg, /@keyframes signal/);
    assert.match(svg, /@keyframes node-pulse/);
    assert.match(svg, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(svg, /Ganesh Bakkera/);
  }
});

test("dark and light profile assets use distinct palettes", () => {
  const assets = buildAssets();
  assert.notEqual(assets["profile-header-dark.svg"], assets["profile-header-light.svg"]);
  assert.notEqual(assets["divider-dark.svg"], assets["divider-light.svg"]);
  assert.match(assets["profile-header-dark.svg"], /#0b0912/);
  assert.match(assets["profile-header-light.svg"], /#f7f5fb/);
});

test("divider assets contain animation and reduced-motion fallback", () => {
  const assets = buildAssets();
  for (const theme of Object.keys(THEMES)) {
    const svg = assets["divider-" + theme + ".svg"];
    assert.match(svg, /@keyframes divider-dash/);
    assert.match(svg, /@keyframes divider-pulse/);
    assert.match(svg, /@media \(prefers-reduced-motion: reduce\)/);
  }
});
