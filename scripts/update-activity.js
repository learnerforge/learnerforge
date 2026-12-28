"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ACTIVITY_FILE = path.join(__dirname, "..", "activity.json");
const README_FILE = path.join(__dirname, "..", "README.md");
const DEFAULT_USERNAME = "learnerforge";
const WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function validateActivity(activity) {
  if (!activity || typeof activity !== "object" || Array.isArray(activity)) throw new TypeError("activity.json must contain a JSON object");
  for (const field of ["learning", "building", "exploring", "open_to", "focus_roles"]) {
    if (!Array.isArray(activity[field])) throw new TypeError('"' + field + '" must be an array');
    if (activity[field].some((item) => typeof item !== "string" || !item.trim())) throw new TypeError('"' + field + '" must contain only non-empty strings');
  }
  return activity;
}

async function fetchJson(url, options = {}) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const response = await fetchImpl(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "learnerforge-profile-automation/2.0",
      ...(options.token ? { Authorization: "Bearer " + options.token } : {}),
    },
    signal: AbortSignal.timeout(options.timeoutMs || 10000),
  });
  if (!response.ok) throw new Error("GitHub API request failed (" + response.status + "): " + url);
  return response.json();
}

function eventWindow(events, since) {
  return events.filter((event) => {
    const createdAt = Date.parse(event.created_at);
    return Number.isFinite(createdAt) && createdAt >= since;
  });
}

async function getRecentActivity(options = {}) {
  const username = options.username || DEFAULT_USERNAME;
  const now = options.now ? new Date(options.now) : new Date();
  const since = now.getTime() - WINDOW_MS;
  const request = options.request || ((url) => fetchJson(url, options));
  const [events, repositories] = await Promise.all([
    request("https://api.github.com/users/" + encodeURIComponent(username) + "/events?per_page=100"),
    request("https://api.github.com/users/" + encodeURIComponent(username) + "/repos?sort=updated&per_page=100"),
  ]);
  if (!Array.isArray(events) || !Array.isArray(repositories)) throw new TypeError("GitHub activity endpoints returned an unexpected response");

  const recentEvents = eventWindow(events, since);
  const pullRequests = new Set();
  const issues = new Set();
  for (const event of recentEvents) {
    const repo = event.repo?.name;
    if (!repo) continue;
    if (event.type === "PullRequestEvent" && ["opened", "reopened"].includes(event.payload?.action) && event.payload?.pull_request?.number) {
      pullRequests.add(repo + "#" + event.payload.pull_request.number);
    }
    if (event.type === "IssuesEvent" && ["opened", "reopened"].includes(event.payload?.action) && event.payload?.issue?.number) {
      issues.add(repo + "#" + event.payload.issue.number);
    }
  }

  const recentRepos = repositories
    .filter((repo) => Number.isFinite(Date.parse(repo.updated_at)) && Date.parse(repo.updated_at) >= since)
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
    .slice(0, 3)
    .map((repo) => ({ name: repo.name, stars: Number.isInteger(repo.stargazers_count) ? repo.stargazers_count : 0, url: repo.html_url }));

  return {
    pushEvents: recentEvents.filter((event) => event.type === "PushEvent").length,
    pullRequestsOpened: pullRequests.size,
    issuesOpened: issues.size,
    recentRepos,
  };
}

function badge(label, value, color, logo = "github") {
  const safeLabel = encodeURIComponent(label).replace(/-/g, "--");
  const safeValue = encodeURIComponent(String(value)).replace(/-/g, "--");
  const alt = (label + " " + value).replace(/[&<>"']/g, "");
  return '<img src="https://img.shields.io/badge/' + safeLabel + "-" + safeValue + "-" + color + '?style=flat-square&logo=' + logo + '&logoColor=white" alt="' + alt + '" />';
}

function generateSection(activity, stats, now = new Date()) {
  const lines = ["## Live Activity", ""];
  if (activity.focus_roles.length) {
    lines.push("**Target Roles**", "", '<p align="center">');
    for (const role of activity.focus_roles) lines.push("  " + badge(role, "", "7C3AED", "target"));
    lines.push("</p>", "");
  }
  for (const [heading, key] of [["Currently Learning", "learning"], ["Building", "building"], ["Exploring", "exploring"]]) {
    if (activity[key].length) {
      lines.push("**" + heading + "**", "");
      for (const item of activity[key]) lines.push("- " + item);
      lines.push("");
    }
  }
  lines.push("**Recent GitHub Activity** *(last 7 days)*", "");
  if (stats) {
    lines.push('<p align="center">');
    lines.push("  " + badge("Push events", stats.pushEvents, "8B5CF6", "git"));
    lines.push("  " + badge("PRs opened", stats.pullRequestsOpened, "7C3AED"));
    lines.push("  " + badge("Issues opened", stats.issuesOpened, "6D28D9"));
    lines.push("</p>", "");
    if (stats.recentRepos.length) {
      lines.push("**Recently updated repositories**", "");
      for (const repo of stats.recentRepos) {
        const safeName = repo.name.replace(/[\[\]()]/g, "");
        if (/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(repo.url)) lines.push("- [" + safeName + "](" + repo.url + ") — " + repo.stars + " stars");
      }
      lines.push("");
    }
  } else {
    lines.push("_Live GitHub activity is temporarily unavailable; profile information above remains current._", "");
  }
  if (activity.open_to.length) {
    lines.push("**Open To**", "");
    for (const item of activity.open_to) lines.push("- " + item);
    lines.push("");
  }
  lines.push('<p align="center"><i>Last updated: ' + now.toISOString().slice(0, 10) + "</i></p>", "");
  return lines.join("\n");
}

function updateReadme(newSection, readmePath = README_FILE) {
  const readme = fs.readFileSync(readmePath, "utf8");
  const startMarker = "<!-- LIVE_ACTIVITY_START -->";
  const endMarker = "<!-- LIVE_ACTIVITY_END -->";
  const start = readme.indexOf(startMarker);
  const end = readme.indexOf(endMarker);
  if (start === -1 || end === -1 || end < start ||
      readme.indexOf(startMarker, start + startMarker.length) !== -1 ||
      readme.indexOf(endMarker, end + endMarker.length) !== -1) {
    throw new Error("README must contain exactly one ordered pair of live activity markers");
  }
  const updated = readme.slice(0, start) + startMarker + "\n" + newSection + endMarker + readme.slice(end + endMarker.length);
  const temporaryPath = readmePath + ".tmp";
  fs.writeFileSync(temporaryPath, updated, "utf8");
  fs.renameSync(temporaryPath, readmePath);
}

async function main() {
  try {
    const activity = validateActivity(JSON.parse(fs.readFileSync(ACTIVITY_FILE, "utf8")));
    let stats = null;
    try {
      stats = await getRecentActivity({ token: process.env.GITHUB_TOKEN });
      console.log("GitHub activity: " + stats.pushEvents + " push events, " + stats.pullRequestsOpened + " PRs opened, " + stats.issuesOpened + " issues opened");
    } catch (error) {
      console.warn("Live GitHub activity unavailable:", error.message);
    }
    updateReadme(generateSection(activity, stats));
    console.log("README live activity section updated");
  } catch (error) {
    console.error("Profile update failed:", error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = { validateActivity, fetchJson, eventWindow, getRecentActivity, generateSection, updateReadme };
