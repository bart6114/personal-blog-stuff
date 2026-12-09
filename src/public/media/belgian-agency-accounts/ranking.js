const chart = document.getElementById("firm-growth-chart");
const controls = chart.querySelector(".agency-ranking-switch");
const middle = chart.querySelector(".agency-ranking-middle");
const lists = chart.querySelectorAll("ol");
const extra = chart.querySelector(".agency-ranking-extra").content.firstElementChild;
const rows = [...chart.querySelectorAll("li"), extra].map(element => {
  const base = Number(element.dataset.base);
  const delta = Number(element.dataset.end) - base;
  return { element, delta, percent: base > 0 ? 100 * delta / base : null };
});

const euro = new Intl.NumberFormat("en-IE", {
  style: "currency", currency: "EUR", maximumFractionDigits: 0, signDisplay: "exceptZero"
});
const euroShort = new Intl.NumberFormat("en-IE", {
  maximumFractionDigits: 0, signDisplay: "exceptZero"
});
function compactEuro(value) {
  if (Math.abs(value) < 1000) return euro.format(value).replace("-", "−");
  return euroShort.format(value / 1000).replace(/^([+-]?)/, "$1€").replace("-", "−") + "k";
}

function setMetric(metric) {
  const relative = metric === "relative";
  const sorted = rows.filter(row => !relative || row.percent !== null);
  const value = row => relative ? row.percent : row.delta;
  sorted.sort((a, b) => value(b) - value(a));
  // The graph uses 300 SVG units. Zero and grid lines stay aligned across all rows.
  const unitsPerTick = relative ? 100 : 2500000;
  const ticks = chart.querySelectorAll(".agency-ranking-ticks span");
  const tickLabels = relative ? ["−100%", "0%", "+100%"] : ["−€2.5m", "€0", "+€2.5m"];
  ticks.forEach((tick, index) => { tick.textContent = tickLabels[index]; });

  chart.querySelector("#agency-declines")?.removeAttribute("id");
  for (const row of sorted) {
    const { element, percent, delta } = row;
    const rect = element.querySelector("rect");
    const length = 100 * value(row) / unitsPerTick;
    rect.setAttribute("x", String(120 + Math.min(length, 0)));
    rect.setAttribute("width", String(Math.abs(length)));
    rect.setAttribute("class", length < 0 ? "decline" : "increase");

    const percentLabel = percent === null ? "n/a" : (percent > 0 ? "+" : "") + percent.toFixed(1).replace("-", "−") + "%";
    const amount = compactEuro(delta);
    const label = element.querySelector(".agency-ranking-value");
    label.firstChild.textContent = relative ? percentLabel : amount;
    label.querySelector("small").textContent = relative ? amount : percentLabel;
    label.title = euro.format(delta).replace("-", "−");
    label.querySelector("small").removeAttribute("title");
  }
  sorted.find(row => value(row) < 0).element.id = "agency-declines";
  const parts = [sorted.slice(0, 5), sorted.slice(5, -5), sorted.slice(-5)];
  lists.forEach((list, i) => list.replaceChildren(...parts[i].map(row => row.element)));
  chart.querySelectorAll("[data-middle-count]").forEach(el => { el.textContent = parts[1].length; });
  chart.querySelector("#agency-ranking-count").textContent = sorted.length + " agencies";
  for (const button of controls.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.value === metric));
  }
}

for (const button of controls.querySelectorAll("button")) {
  button.addEventListener("click", () => setMetric(button.value));
}
controls.hidden = false;
function revealLinkedDecline() {
  if (location.hash !== "#agency-declines") return;
  if (middle.contains(chart.querySelector("#agency-declines"))) middle.open = true;
  chart.querySelector("#agency-declines").scrollIntoView();
}
window.addEventListener("hashchange", revealLinkedDecline);
revealLinkedDecline();
