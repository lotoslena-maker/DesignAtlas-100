"use strict";
(() => {
  const get = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const frame = get("frame");
  const compare = get("compare");

  async function read(path) {
    const response = await fetch(path, {redirect:"error"});
    if (!response.ok) throw Error("Unavailable file");
    return response.text();
  }

  // Bundle local assets as data URLs. Never insert demo markup into the studio DOM.
  function newNonce() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)),
      byte => byte.toString(16).padStart(2, "0")).join("");
  }
  async function bundle(design, nonce = newNonce()) {
    let html = await read(design.entry);
    // Require a predictable policy insertion point, including demos with an implicit head.
    const start = /^(\s*<!doctype\s+html>\s*<html(?:\s[^>]*)?>\s*)(?:<head\s*>|(?=<meta\s))/i;
    if (!start.test(html) || /<meta\b[^>]*\bhttp-equiv\s*=|<(?:base|object|embed|iframe)\b/i.test(html))
      throw Error("Unsupported document");
    // Only the reviewed sibling JS format receives script execution permission.
    // The CSP also rejects inline handlers and unapproved scripts in the downloaded file.
    const localScript = /<script\s+(defer\s+)?src\s*=\s*(["'])([\w-]+\.js)\2(\s+defer)?\s*>\s*<\/script\s*>/gi;
    if (/<script\b/i.test(html.replace(localScript, ""))) throw Error("Unsupported script");
    html = html.replace(localScript, (_, before, quote, file, after) =>
      `<script nonce="${nonce}"${before || after ? " defer" : ""} src="${file}"></script>`);
    const base = design.entry.slice(0, -"index.html".length);
    const mime = {css:"text/css", js:"text/javascript", svg:"image/svg+xml"};
    const references = /\b(src|href)=(["'])([\w.-]+\.(css|js|svg))\2/gi;
    for (const [ref, attribute, , file, ext] of html.matchAll(references)) {
      const content = await read(base + file);
      const url = "data:" + mime[ext] + ";charset=utf-8," + encodeURIComponent(content).replaceAll("'", "%27");
      html = html.replaceAll(ref, () => attribute + '="' + url + '"');
    }
    if (/<(?:img|script)\b[^>]*\bsrc=["'](?!data:)|<link\b[^>]*href=["'](?!data:)/i.test(html))
      throw Error("Unsupported dependency");
    const policy = `default-src 'none'; style-src data: 'unsafe-inline'; script-src 'nonce-${nonce}'; img-src data:; base-uri 'none'; form-action 'none'`;
    const notice = [design.name, design.author, design.license].join(" · ").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
    return html.replace(start, (_, root) => `${root}<head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="author" content="${notice}">`);
  }

  function edited(source) {
    const font = get("font").value;
    const size = get("size").value;
    const color = get("color").value;
    if (!["","Georgia","Arial","monospace"].includes(font) ||
        !["100%","110%","125%"].includes(size) || !/^#[\da-f]{6}$/i.test(color)) throw Error();
    let css = size === "100%" ? "" : `html{font-size:${size}!important}`;
    if (font) css += `h1,h2,h3{font-family:${font},sans-serif!important}`;
    if (get("custom").checked) css += `:root{--accent:${color}!important}h1{color:${color}!important}`;
    return source.replace('<meta name="author"', `<style>${css}</style><meta name="author"`);
  }

  function editor(design) {
    let source, preview;
    const nonce = newNonce();
    const form = get("editor");
    const result = get("result");
    async function apply(download) {
      const buttons = form.querySelectorAll("button");
      buttons.forEach(button => button.disabled = true);
      try {
        source ??= await bundle(design, nonce);
        const output = edited(source);
        if (download) {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(new Blob([output], {type:"text/html;charset=utf-8"}));
          link.download = "DesignAtlas-" + design.id + ".html";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 30000);
          announce(result, "downloaded");
        } else {
          if (preview) URL.revokeObjectURL(preview);
          // Sandboxed Blob documents cannot reload their own URL for a fragment.
          const route = `<script nonce="${nonce}">document.addEventListener("click", event => {
            const link = event.target.closest('a[href^="#"]');
            if (!link || event.defaultPrevented) return;
            event.preventDefault();
            history.pushState(null,"",link.hash);
            dispatchEvent(new HashChangeEvent("hashchange"));
            document.getElementById(link.hash.slice(1))?.scrollIntoView();
          });</script>`;
          preview = URL.createObjectURL(new Blob([output.replace('<meta name="author"', () => route + '<meta name="author"')], {type:"text/html;charset=utf-8"}));
          frame.src = preview;
          announce(result, "applied");
        }
      } catch {
        announce(result, "failed");
      } finally {
        buttons.forEach(button => button.disabled = false);
      }
    }
    form.onsubmit = event => {event.preventDefault(); apply(false);};
    form.onreset = () => {frame.src = design.entry; if (preview) URL.revokeObjectURL(preview); announce(result, "reset");};
    get("color").oninput = () => get("custom").checked = true;
    get("export").onclick = () => apply(true);
  }

  const language = get("studio-lang");
  const key = "atlas-language";
  let lang = "uk";
  try {if (JSON.parse(localStorage.getItem(key)) === "en") lang = "en";} catch {}
  const local = (uk, en) => lang === "uk" ? uk : en;
  const messages = {
    loading: ["Завантаження…", "Loading…"],
    missing: ["Дизайн не знайдено або каталог недоступний.", "Design not found or catalog unavailable."],
    candidate: ["Кандидат · інтерактивна демонстрація", "Candidate · interactive demo"],
    accepted: ["Прийнятий дизайн", "Accepted design"],
    downloaded: ["HTML підготовлено для завантаження.", "HTML ready for download."],
    applied: ["Зміни застосовано.", "Changes applied."],
    reset: ["Відновлено оригінал.", "Original restored."],
    failed: ["Не вдалося зібрати файл. Перевірте доступність та формат ресурсів.", "Could not bundle the file. Check asset availability and format."]
  };
  function announce(node, state) {
    node.dataset.state = state;
    node.textContent = local(...messages[state]);
  }
  let paintDesigns = () => get("design-title").textContent = local("Демонстрація дизайну", "Design preview");
  function translate() {
    document.documentElement.lang = lang;
    language.textContent = local("EN", "UA");
    language.lang = local("en", "uk");
    language.setAttribute("aria-label", local("EN — Switch to English", "UA — Перейти українською"));
    for (const node of document.querySelectorAll("[data-en]")) {
      node.dataset.uk ??= node.textContent;
      node.textContent = local(node.dataset.uk, node.dataset.en);
    }
    for (const status of document.querySelectorAll("[data-state]")) announce(status, status.dataset.state);
    get("studio").setAttribute("aria-label", local("Студія", "Studio"));
    get("color").setAttribute("aria-label", local("Колір акценту", "Accent color"));
    frame.title = local("Основне демо", "Primary demo");
    get("other").title = local("Демо для порівняння", "Comparison demo");
    paintDesigns();
  }
  language.onclick = () => {
    lang = local("en", "uk");
    try {localStorage.setItem(key, JSON.stringify(lang));} catch {}
    translate();
  };
  announce(get("preview-status"), "loading");
  translate();
  function label(design) {return design.id + " — " + local(design.nameUk || design.name, design.name);}
  function describe(slot, design) {
    get(slot).textContent = label(design);
    get(slot + "-info").textContent = design.style + " · " + design.description[lang];
  }
  async function start() {
    const registry = JSON.parse(await read("catalog/designs.json")).filter(d =>
      /^\d{3,}$/.test(d.id) && /^designs\/[a-z0-9-]+\/[a-z0-9-]+\/index\.html$/.test(d.entry));
    const design = registry.find(d => d.id === params.get("id"));
    if (!design) throw Error();
    announce(get("preview-status"), design.status === "accepted" ? "accepted" : "candidate");
    get("license").textContent = design.license;
    frame.src = design.entry;
    get("standalone").href = design.entry;
    const others = registry.filter(d => d.id !== design.id);
    for (const d of others) compare.add(new Option(label(d), d.id));
    const suggestions = [];
    const updateMatches = () => {
      for (const [button, other] of suggestions) {
        button.textContent = label(other);
        button.setAttribute('aria-pressed', String(compare.value === other.id));
      }
    };
    paintDesigns = () => {
      updateMatches();
      get("design-title").textContent = label(design);
      describe("first", design);
      others.forEach((d, i) => compare.options[i + 1].textContent = label(d));
      const selected = others.find(d => d.id === compare.value);
      if (selected) describe("second", selected);
    };
    paintDesigns();
    function refresh() {
      const selected = others.find(d => d.id === compare.value);
      get("second-stage").hidden = !selected;
      if (selected) {
        describe("second", selected);
        get("other").src = selected.entry;
        params.set("compare", selected.id);
      } else {
        get("other").removeAttribute("src");
        params.delete("compare");
      }
      updateMatches();
      history.replaceState(null, "", "?" + params);
    }
    compare.value = params.get("compare") || "";
    if (!compare.value) compare.value = "";
    compare.onchange = refresh;
    refresh();
    const devices = document.querySelectorAll("button[data-device]");
    for (const button of devices) button.onclick = () => {
      for (const pane of [frame, get("other")]) pane.dataset.device = button.dataset.device;
      for (const item of devices) item.setAttribute("aria-pressed", String(item === button));
    };
    editor(design);
    get("studio").hidden = false;
    // Optional rankings must never block the primary demo or manual comparison.
    try {
      const ids = JSON.parse(await read("catalog/related.json"))[design.id];
      if (!Array.isArray(ids)) return;
      for (const id of new Set(ids.slice(0, 3))) {
        const other = others.find(candidate => candidate.id === id);
        if (!other) continue;
        const button = document.createElement("button");
        button.className = "outline";
        button.type = "button";
        button.onclick = () => {
          compare.value = compare.value === id ? "" : id;
          refresh();
        };
        suggestions.push([button, other]);
        get("matches").append(button);
      }
      updateMatches();
      get("related").hidden = !suggestions.length;
    } catch {
      get("related").hidden = true;
    }
  }
  start().catch(() => announce(get("preview-status"), "missing"));
})();
