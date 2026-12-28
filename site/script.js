"use strict";

const root = document.documentElement;
const themeButton = document.querySelector("[data-theme-toggle]");
const themeKey = "ganesh-profile-theme";

function applyTheme(theme) {
  root.dataset.theme = theme;
  const isLight = theme === "light";
  themeButton?.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  if (themeButton) {
    const icon = themeButton.querySelector(".theme-icon");
    if (icon) icon.textContent = isLight ? "☼" : "◐";
  }
}

let savedTheme = null;
try { savedTheme = localStorage.getItem(themeKey); } catch { /* Storage can be unavailable in private contexts. */ }
applyTheme(savedTheme === "light" ? "light" : "dark");

themeButton?.addEventListener("click", () => {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  applyTheme(next);
  try { localStorage.setItem(themeKey, next); } catch { /* Theme still changes for this page view. */ }
});

const filterButtons = [...document.querySelectorAll("[data-filter]")];
const projectCards = [...document.querySelectorAll(".project-card")];
const filterStatus = document.querySelector("[data-filter-status]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let visible = 0;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    projectCards.forEach((card) => {
      const show = filter === "all" || card.dataset.category === filter;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (filterStatus) filterStatus.textContent = filter === "all" ? "Showing all projects" : `Showing ${visible} ${filter === "ai" ? "AI / ML" : filter} projects`;
  });
});

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());
