function toggleTheme() {
  const body = document.body;
  const currentTheme = body.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  body.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  updateThemeIcon(newTheme);
}
function updateThemeIcon(theme) {
  const btn = document.getElementById("themeToggle");
  if (btn) btn.innerText = theme === "dark" ? "☀️" : "🌙";
}
const savedTheme = localStorage.getItem("theme") || "light";
document.body.setAttribute("data-theme", savedTheme);
document.addEventListener("DOMContentLoaded", () => {
  updateThemeIcon(savedTheme);
});
