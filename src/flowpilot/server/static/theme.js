(() => {
  const systemColor = window.matchMedia("(prefers-color-scheme: dark)");
  const themes = ["system", "light", "dark"];
  let preference = "system";
  try {
    const stored = window.localStorage.getItem("mrz-theme");
    if (themes.includes(stored)) preference = stored;
  } catch { /* Storage can be disabled. */ }

  function apply() {
    const theme = preference === "system" ? (systemColor.matches ? "dark" : "light") : preference;
    document.documentElement.dataset.theme = theme;
  }

  systemColor.addEventListener("change", apply);
  apply();

  document.addEventListener("DOMContentLoaded", () => {
    const control = document.getElementById("theme");
    control.value = preference;
    control.hidden = false;
    control.addEventListener("change", () => {
      preference = control.value;
      try { window.localStorage.setItem("mrz-theme", preference); } catch { /* Use the current page choice. */ }
      apply();
    });
  });
})();
