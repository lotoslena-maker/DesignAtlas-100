"use strict";
(() => {
  const root = document.documentElement;
  const shell = document.getElementById("atlas-theme");
  const key = "atlas-theme-preference";
  const isLight = t => t === "light";
  const valid = t => t === "light" || t === "dark";
  const action = (t, design = false) => root.lang === "en"
    ? (isLight(t) ? "Dark" : "Light") + (design ? " design theme" : " theme")
    : (isLight(t) ? "Темна" : "Світла") + (design ? " тема дизайну" : " тема");
  function read() { try { const t = localStorage.getItem(key); return valid(t) ? t : "dark"; } catch { return "dark"; } }
  function paintShell() { if (shell) shell.textContent = action(root.dataset.theme); }
  if (shell) {
    root.dataset.theme = read();
    paintShell();
    shell.addEventListener("click", () => {
      root.dataset.theme = isLight(root.dataset.theme) ? "dark" : "light";
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
      paintShell();
    });
    new MutationObserver(paintShell).observe(root, {attributes:true, attributeFilter:["lang"]});
  }
  const frame = document.getElementById("frame");
  const control = document.getElementById("design-theme");
  if (!frame || !control) return;
  let current = "dark", ready = false;
  function paintDesign() { control.textContent = action(current, true); control.disabled = !ready; }
  paintDesign();
  new MutationObserver(paintDesign).observe(root, {attributes:true, attributeFilter:["lang"]});
  window.addEventListener("message", event => {
    if (event.source !== frame.contentWindow || event.origin !== "null" || event.data?.type !== "designatlas:theme-state" || !valid(event.data.theme)) return;
    current = event.data.theme;
    ready = true;
    paintDesign();
  });
  frame.addEventListener("load", () => {
    frame.contentWindow?.postMessage({type:"designatlas:theme-query"}, "*");
  });
  control.addEventListener("click", () => {
    if (ready) frame.contentWindow?.postMessage({type:"designatlas:theme-set", theme:isLight(current) ? "dark" : "light"}, "*");
  });
})();
