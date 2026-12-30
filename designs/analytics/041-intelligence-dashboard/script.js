"use strict";
const data = [
  [840, 1320, 1280, 1580, 1210, 1450, 1720, 1520, 2140, 1920, 2070, 2400],
  [475, 482, 784, 703, 827, 1042, 984, 813, 941, 1139, 1052, 954],
  [87, 62, 69, 44, 62, 31, 45, 88, 118, 54, 65, 39]
];
// Ukrainian uses the genitive for the comparison period.
const comparisonMonths = ["січня","лютого","березня","квітня","травня","червня",
  "липня","серпня","вересня","жовтня","листопада","грудня"];
const root = document.documentElement;
const $ = id => document.getElementById(id);
const buttons = [...document.querySelectorAll("#metrics button")];
const labels = [...document.querySelectorAll("[data-en]")];
labels.forEach(el => el.dataset.uk = el.textContent);
let selected = 0;
function render() {
  const values = data[selected];
  const i = Number($("month").value) - 1;
  const format = new Intl.NumberFormat(root.lang);
  const months = values.map((_, n) => new Date(2025,n,1).toLocaleString(root.lang,{month:"long"}));
  buttons.forEach((btn, n) => btn.setAttribute("aria-pressed", String(n === selected)));
  const metric = buttons[selected].textContent;
  $("month").setAttribute("aria-valuetext", months[i]);
  $("period").textContent = metric + " / " + months[i];
  $("total").textContent = format.format(values[i]);
  const en = root.lang === "en";
  const change = i ? (values[i] / values[i-1] - 1) : 0;
  $("delta").textContent = i ?
    change.toLocaleString(root.lang, {style:"percent", signDisplay:"always", maximumFractionDigits:1}) +
      (en ? " vs " + months[i-1] : " проти " + comparisonMonths[i-1]) :
    (en ? "First month" : "Перший місяць");
  const total = values.reduce((a,b) => a+b);
  $("annual").textContent = format.format(total);
  $("mean").textContent = format.format(Math.round(total / values.length));
  const y = values.map(v => 250 - v * 240 / Math.max(...values));
  const points = y.map((v,n) => n*100 + "," + v).join(" ");
  document.querySelector("polygon").setAttribute("points","0,250 " + points + " 1100,250");
  document.querySelector("polyline").setAttribute("points",points);
  const cursor = document.querySelector("line");
  cursor.setAttribute("x1", i*100);
  cursor.setAttribute("x2", i*100);
  document.querySelector("circle").setAttribute("cx",i*100);
  document.querySelector("circle").setAttribute("cy",y[i]);
  $("metric").textContent = metric;
  document.querySelector("tbody").replaceChildren(...values.map((v,n) => {
    const row = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = months[n];
    row.append(heading);
    row.insertCell().textContent = format.format(v);
    if (n === i) row.setAttribute("aria-current","true");
    return row;
  }));
}
function theme(value) {
  if (!["dark","light"].includes(value)) return;
  root.dataset.theme = value;
  $("theme").textContent = root.lang === "uk" ?
    (value === "dark" ? "Світла тема" : "Темна тема") :
    (value === "dark" ? "Light theme" : "Dark theme");
  if (parent !== window && location.origin !== "null")
    parent.postMessage({type:"designatlas:theme-state",theme:value}, location.origin);
}
window.addEventListener("message", event => {
  if (parent === window || event.source !== parent || event.origin !== location.origin) return;
  if (event.data?.type === "designatlas:theme-set") theme(event.data.theme);
  if (event.data?.type === "designatlas:theme-query") theme(root.dataset.theme);
});
buttons.forEach((btn,n) => btn.onclick = () => {selected=n; render()});
$("month").oninput = render;
$("theme").onclick = () => theme(root.dataset.theme === "dark" ? "light" : "dark");
$("language").onclick = () => {
  root.lang = root.lang === "uk" ? "en" : "uk";
  $("language").textContent = root.lang === "uk" ? "EN" : "UA";
  labels.forEach(el => el.textContent = el.dataset[root.lang]);
  theme(root.dataset.theme);
  render();
};
theme(root.dataset.theme);
render();
