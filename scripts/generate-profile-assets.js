"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ASSET_DIR = path.join(__dirname, "..", "assets");

const THEMES = {
  dark: {
    backgroundStart: "#0b0912",
    backgroundEnd: "#131022",
    border: "#33294d",
    glow: "#9b7cff",
    grid: "#b49aff",
    text: "#f3efff",
    muted: "#b8b1c8",
    subtle: "#8d849f",
    accent: "#b49aff",
    accentStrong: "#9874f5",
    orbitOne: "#9b7cff",
    orbitTwo: "#b9a5ff",
    coreFill: "#171127",
    coreInner: "#21173a",
    coreStroke: "#d8c9ff",
    coreCross: "#a78bfa",
    node: "#c4b5fd",
    nodeStrong: "#a78bfa",
    nodeSoft: "#e9ddff",
    signal: "#a78bfa",
  },
  light: {
    backgroundStart: "#f7f5fb",
    backgroundEnd: "#ece6f8",
    border: "#cfc4e3",
    glow: "#8a63dc",
    grid: "#7049c7",
    text: "#211a30",
    muted: "#5f5670",
    subtle: "#746b83",
    accent: "#7049c7",
    accentStrong: "#5e37b5",
    orbitOne: "#7049c7",
    orbitTwo: "#8a65d8",
    coreFill: "#ffffff",
    coreInner: "#f0eafb",
    coreStroke: "#7049c7",
    coreCross: "#7049c7",
    node: "#7049c7",
    nodeStrong: "#5e37b5",
    nodeSoft: "#3f2a7a",
    signal: "#7049c7",
  },
};

function buildHeaderSvg(themeName) {
  const theme = THEMES[themeName];
  if (!theme) throw new Error("Unknown theme: " + themeName);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300" role="img" aria-labelledby="title desc">
  <title id="title">Ganesh Bakkera — Reliable software for data and machine learning</title>
  <desc id="desc">Animated profile banner with an orbital data, model and system diagram.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${theme.backgroundStart}"/>
      <stop offset="1" stop-color="${theme.backgroundEnd}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.5" r="0.55">
      <stop offset="0" stop-color="${theme.glow}" stop-opacity="0.28"/>
      <stop offset="0.55" stop-color="${theme.glow}" stop-opacity="0.08"/>
      <stop offset="1" stop-color="${theme.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="coreStroke" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${theme.coreStroke}"/>
      <stop offset="1" stop-color="${theme.accentStrong}"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="${theme.grid}" stroke-opacity="0.10"/>
    </pattern>
    <clipPath id="cardClip"><rect x="1" y="1" width="1198" height="298" rx="24"/></clipPath>
  </defs>
  <style>
    .orbit-one, .orbit-two, .core, .glow, .node, .pulse-dot { transform-box: fill-box; transform-origin: center; }
    .orbit-one { animation: orbit 28s linear infinite; }
    .orbit-two { animation: orbit-reverse 38s linear infinite; }
    .signal-path { animation: signal 4.5s linear infinite; }
    .core { animation: core-float 6s ease-in-out infinite; }
    .glow { animation: breathe 6s ease-in-out infinite; }
    .node-a, .node-b, .node-c, .node-d { animation: node-pulse 3.8s ease-in-out infinite; }
    .node-b { animation-delay: 0.9s; }
    .node-c { animation-delay: 1.7s; }
    .node-d { animation-delay: 2.4s; }
    .pulse-dot { animation: node-pulse 2.8s ease-in-out infinite; }
    @keyframes orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes orbit-reverse { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
    @keyframes signal { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -140; } }
    @keyframes breathe { 0%, 100% { opacity: 0.72; transform: scale(0.97); } 50% { opacity: 1; transform: scale(1.03); } }
    @keyframes core-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    @keyframes node-pulse { 0%, 100% { opacity: 0.55; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.18); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <g clip-path="url(#cardClip)">
    <rect x="1" y="1" width="1198" height="298" fill="url(#bg)"/>
    <rect x="1" y="1" width="1198" height="298" fill="url(#grid)"/>
    <rect x="1" y="1" width="1198" height="298" fill="url(#glow)"/>
    <g font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif">
      <circle class="pulse-dot" cx="72" cy="79" r="4" fill="${theme.accent}"/>
      <text x="88" y="84" fill="${theme.accent}" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', monospace" font-size="14" font-weight="600" letter-spacing="2.4">APPLIED AI/ML · DATA SYSTEMS · SOFTWARE ENGINEERING</text>
      <text x="64" y="156" fill="${theme.text}" font-size="66" font-weight="700" letter-spacing="-2">Ganesh Bakkera</text>
      <text x="64" y="204" fill="${theme.muted}" font-size="25">Reliable software for data and machine learning.</text>
      <text x="64" y="246" fill="${theme.subtle}" font-size="16">MGIT, Hyderabad · B.Tech CSE (AI &amp; ML) · <tspan fill="${theme.accent}" font-weight="600">GATE DA 2027</tspan></text>
    </g>
    <g>
      <g class="orbit-one"><ellipse cx="985" cy="150" rx="146" ry="52" transform="rotate(-27 985 150)" fill="none" stroke="${theme.orbitOne}" stroke-opacity="0.45" stroke-width="1.3"/></g>
      <g class="orbit-two"><ellipse cx="985" cy="150" rx="104" ry="84" transform="rotate(38 985 150)" fill="none" stroke="${theme.orbitTwo}" stroke-opacity="0.35" stroke-width="1.2"/></g>
      <path class="signal-path" d="M864 194L918 158L964 174L1004 112L1050 132L1108 86" fill="none" stroke="${theme.signal}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 9"/>
      <g class="glow"><circle cx="985" cy="150" r="92" fill="${theme.glow}" fill-opacity="0.12"/></g>
      <g class="core">
        <path d="M985 106L1024 129V172L985 195L946 172V129Z" fill="${theme.coreFill}" stroke="url(#coreStroke)" stroke-width="1.8"/>
        <path d="M985 124L1008 138V163L985 177L962 163V138Z" fill="${theme.coreInner}" stroke="${theme.coreCross}" stroke-opacity="0.65" stroke-width="1.2"/>
        <path d="M985 124V177M962 138L1008 163M1008 138L962 163" stroke="${theme.coreCross}" stroke-opacity="0.55" stroke-width="1.1"/>
        <circle cx="985" cy="150" r="14" fill="${theme.accent}" fill-opacity="0.18" stroke="${theme.coreStroke}" stroke-width="1.3"/>
        <circle cx="985" cy="150" r="4.5" fill="${theme.nodeSoft}"/>
      </g>
      <circle class="node node-a" cx="864" cy="194" r="5.5" fill="${theme.node}"/>
      <circle class="node node-b" cx="1108" cy="86" r="6" fill="${theme.nodeStrong}"/>
      <circle class="node node-c" cx="918" cy="158" r="4" fill="${theme.nodeSoft}"/>
      <circle class="node node-d" cx="1050" cy="132" r="4.5" fill="${theme.node}"/>
      <g fill="${theme.subtle}" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', monospace" font-size="10" letter-spacing="1.4">
        <text x="842" y="225">DATA</text>
        <text x="1070" y="116">MODEL</text>
        <text x="1008" y="230">SYSTEM</text>
      </g>
    </g>
  </g>
  <rect x="1" y="1" width="1198" height="298" rx="24" fill="none" stroke="${theme.border}" stroke-width="1.5"/>
</svg>
`;
}

function buildDividerSvg(themeName) {
  const theme = THEMES[themeName];
  if (!theme) throw new Error("Unknown theme: " + themeName);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="36" viewBox="0 0 1200 36" role="presentation">
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${theme.accent}" stop-opacity="0"/>
      <stop offset="0.12" stop-color="${theme.accent}" stop-opacity="0.45"/>
      <stop offset="0.5" stop-color="${theme.accent}" stop-opacity="0.9"/>
      <stop offset="0.88" stop-color="${theme.accent}" stop-opacity="0.45"/>
      <stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .dash { animation: divider-dash 6s linear infinite; }
    .node { transform-box: fill-box; transform-origin: center; animation: divider-pulse 3.6s ease-in-out infinite; }
    .node-b { animation-delay: 1.2s; }
    .node-c { animation-delay: 2.2s; }
    @keyframes divider-dash { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -120; } }
    @keyframes divider-pulse { 0%, 100% { opacity: 0.45; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.15); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <line x1="24" y1="18" x2="1176" y2="18" stroke="url(#fade)" stroke-width="1.2"/>
  <line class="dash" x1="24" y1="18" x2="1176" y2="18" stroke="${theme.accent}" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="2 18"/>
  <circle class="node" cx="24" cy="18" r="3.2" fill="${theme.accent}"/>
  <path class="node node-b" d="M600 11L607 18L600 25L593 18Z" fill="${theme.accent}" fill-opacity="0.85"/>
  <circle class="node node-c" cx="1176" cy="18" r="3.2" fill="${theme.accent}"/>
</svg>
`;
}

function buildAssets() {
  const files = {};
  for (const theme of Object.keys(THEMES)) {
    files["profile-header-" + theme + ".svg"] = buildHeaderSvg(theme);
    files["divider-" + theme + ".svg"] = buildDividerSvg(theme);
  }
  return files;
}

function normalize(text) {
  return text.replace(/\r\n/g, "\n");
}

function writeAssets(assetDir = ASSET_DIR) {
  fs.mkdirSync(assetDir, { recursive: true });
  const files = buildAssets();
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(assetDir, name), content, "utf8");
  }
  return Object.keys(files).map((name) => path.join(assetDir, name));
}

function checkAssets(assetDir = ASSET_DIR) {
  const problems = [];
  for (const [name, expected] of Object.entries(buildAssets())) {
    const file = path.join(assetDir, name);
    if (!fs.existsSync(file)) {
      problems.push(name + " is missing");
      continue;
    }
    if (normalize(fs.readFileSync(file, "utf8")) !== normalize(expected)) {
      problems.push(name + " is out of date");
    }
  }
  return problems;
}

function main(args = process.argv.slice(2)) {
  if (args.includes("--check")) {
    const problems = checkAssets();
    if (problems.length) {
      console.error("Profile assets are out of date:\n- " + problems.join("\n- "));
      console.error("Run: node scripts/generate-profile-assets.js");
      return 1;
    }
    console.log("Profile assets are up to date.");
    return 0;
  }
  const written = writeAssets();
  console.log("Generated " + written.length + " profile assets in " + path.relative(process.cwd(), ASSET_DIR));
  return 0;
}

if (require.main === module) {
  process.exitCode = main();
}

module.exports = {
  ASSET_DIR,
  THEMES,
  buildHeaderSvg,
  buildDividerSvg,
  buildAssets,
  writeAssets,
  checkAssets,
  main,
};
