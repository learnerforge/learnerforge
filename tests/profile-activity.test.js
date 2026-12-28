"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { validateActivity, eventWindow, getRecentActivity, generateSection, updateReadme } = require("../scripts/update-activity.js");

const activity = { learning: ["Probability and statistics"], building: ["A reproducible ML project"], exploring: ["Model evaluation"], open_to: ["AI / ML internships"], focus_roles: ["ML Engineer"] };

test("validates profile activity sections", () => assert.equal(validateActivity(activity), activity));
test("rejects malformed activity configuration", () => {
  assert.throws(() => validateActivity({}), /must be an array/);
  assert.throws(() => validateActivity({ ...activity, building: [""] }), /non-empty strings/);
  assert.throws(() => validateActivity([]), /JSON object/);
});
test("filters events by date and ignores invalid timestamps", () => {
  const since = Date.parse("2026-12-21T00:00:00.000Z");
  assert.equal(eventWindow([
    { created_at: "2026-12-22T00:00:00Z" },
    { created_at: "2026-12-20T23:59:59Z" },
    { created_at: "not-a-date" },
  ], since).length, 1);
});
test("counts distinct opened pull requests and issues", async () => {
  const request = async (url) => url.includes("/events?") ? [
    { type: "PushEvent", created_at: "2026-12-27T10:00:00Z" },
    { type: "PullRequestEvent", created_at: "2026-12-27T10:00:00Z", repo: { name: "learnerforge/demo" }, payload: { action: "opened", pull_request: { number: 4 } } },
    { type: "PullRequestEvent", created_at: "2026-12-27T11:00:00Z", repo: { name: "learnerforge/demo" }, payload: { action: "synchronize", pull_request: { number: 4 } } },
    { type: "PullRequestEvent", created_at: "2026-12-27T12:00:00Z", repo: { name: "learnerforge/demo" }, payload: { action: "opened", pull_request: { number: 5 } } },
    { type: "IssuesEvent", created_at: "2026-12-27T10:00:00Z", repo: { name: "learnerforge/demo" }, payload: { action: "opened", issue: { number: 8 } } },
    { type: "IssuesEvent", created_at: "2026-12-27T11:00:00Z", repo: { name: "learnerforge/demo" }, payload: { action: "closed", issue: { number: 8 } } },
  ] : [
    { name: "older", updated_at: "2026-12-22T00:00:00Z", stargazers_count: 1, html_url: "https://github.com/learnerforge/older" },
    { name: "newer", updated_at: "2026-12-27T00:00:00Z", stargazers_count: 2, html_url: "https://github.com/learnerforge/newer" },
  ];
  const stats = await getRecentActivity({ now: "2026-12-28T12:00:00Z", request });
  assert.equal(stats.pushEvents, 1);
  assert.equal(stats.pullRequestsOpened, 2);
  assert.equal(stats.issuesOpened, 1);
  assert.equal(stats.recentRepos[0].name, "newer");
});
test("rejects unexpected GitHub API payloads", async () => {
  await assert.rejects(getRecentActivity({ request: async () => ({ unexpected: true }) }), /unexpected response/);
});
test("renders an explicit unavailable state rather than stale metrics", () => {
  const output = generateSection(activity, null, new Date("2026-12-28T00:00:00Z"));
  assert.match(output, /temporarily unavailable/);
  assert.match(output, /Last updated: 2026-12-28/);
  assert.doesNotMatch(output, /Commits-/);
});
test("replaces only the README activity section", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "learnerforge-profile-"));
  const file = path.join(directory, "README.md");
  try {
    fs.writeFileSync(file, "# Profile\n\n<!-- LIVE_ACTIVITY_START -->\nold\n<!-- LIVE_ACTIVITY_END -->\n\n## Footer\n");
    updateReadme("## Live Activity\n\nnew\n", file);
    const output = fs.readFileSync(file, "utf8");
    assert.match(output, /# Profile/);
    assert.match(output, /## Live Activity/);
    assert.match(output, /## Footer/);
    assert.doesNotMatch(output, /\nold\n/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});
test("rejects missing README markers without changing the file", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "learnerforge-profile-"));
  const file = path.join(directory, "README.md");
  try {
    const original = "# no markers\n";
    fs.writeFileSync(file, original);
    assert.throws(() => updateReadme("replacement", file), /exactly one ordered pair/);
    assert.equal(fs.readFileSync(file, "utf8"), original);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});
