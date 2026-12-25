// Shared by the server layout (head script, theme-color) and the client theme picker.
export const THEME_KEY = "souqauto_theme";
const KEY = THEME_KEY;
export const THEME_COLORS = { light: "#f2f3f5", dark: "#0e0f12" } as const;

/* Runs in <head> before the first paint, so the page never flashes the wrong colours. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${KEY}");var l=t==="light"||(t!=="dark"&&matchMedia("(prefers-color-scheme: light)").matches);var r=l?"light":"dark";document.documentElement.dataset.theme=r;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=l?"${THEME_COLORS.light}":"${THEME_COLORS.dark}"})}catch(e){}})()`;

