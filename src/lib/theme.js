// Light / dark theme, remembered per device.
const KEY = "bookgram_theme";

export const getTheme = () => {
  if (typeof window === "undefined") return "light";
  try {
    return localStorage.getItem(KEY) || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  } catch {
    return "light";
  }
};

export const setTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* private mode */ }
  window.dispatchEvent(new Event("bookgram:theme"));
};

// runs before the page paints, so there's no flash of the wrong theme
export const themeBootScript = `try{var t=localStorage.getItem("${KEY}")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t}catch(e){}`;
