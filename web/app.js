const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function run() {
  const out = $("results");
  const tempF = Number($("tempF").value);
  const rh = Number($("rh").value);
  const surfRaw = $("surf").value.trim();
  const area = Number($("area").value);
  const ceil = Number($("ceil").value);
  const input = { tempF, relativeHumidity: rh, areaSqFt: area, ceilingHeightFt: ceil, poorVentilation: $("vent").value === "1" };
  if (surfRaw !== "") input.surfaceTempF = Number(surfRaw);
  let r;
  try {
    r = ToolA.assessMoldRisk(input);
  } catch (e) {
    out.innerHTML = '<div class="err">' + esc(e.message) + "</div>";
    return;
  }
  const band = r.riskBand.toLowerCase();
  const cond = r.condensationMarginF <= 0 ? "Condensation likely" : r.condensationMarginF <= 3 ? "Close to dew point" : "No condensation expected";
  out.innerHTML =
    '<div class="result-head"><div><div class="lbl">Mold growth risk score</div><div class="big">' + r.riskScore + ' <span style="font-size:16px;font-weight:600">/ 100</span></div></div>' +
    '<span class="badge ' + band + '">' + esc(r.riskBand) + " risk</span></div>" +
    '<div class="gauge"><i style="left:' + r.riskScore + '%"></i></div>' +
    '<div class="metrics">' +
      '<div class="metric"><strong>' + r.dewPointF + '°F</strong><span>Dew point (' + r.dewPointC + '°C)</span></div>' +
      '<div class="metric"><strong>' + (r.condensationMarginF > 0 ? "+" : "") + r.condensationMarginF + '°F</strong><span>Surface margin · ' + cond + '</span></div>' +
      '<div class="metric"><strong>' + r.absoluteHumidityGm3 + '</strong><span>Absolute humidity (g/m³)</span></div>' +
    "</div>" +
    '<h3 class="sec">Dehumidifier sizing for ' + r.dehumidifier.areaSqFt.toLocaleString() + " sq ft</h3>" +
    '<div class="metrics">' +
      '<div class="metric"><strong>' + r.dehumidifier.recommendedPintsPerDay + ' pints/day</strong><span>Recommended capacity</span></div>' +
      '<div class="metric"><strong style="font-size:14px">' + esc(r.dehumidifier.unitClass) + '</strong><span>Unit class</span></div>' +
      '<div class="metric"><strong>' + esc(r.dehumidifier.targetHumidityRange) + '</strong><span>Target indoor humidity</span></div>' +
    "</div>" +
    '<h3 class="sec">What to do</h3><ul class="list">' + r.recommendations.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
    '<p class="disc">' + esc(r.disclaimer) + "</p>";
}

["tempF", "rh", "surf", "area", "ceil", "vent"].forEach((id) => { $(id).addEventListener("input", run); $(id).addEventListener("change", run); });
document.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => {
  const [t, h, s, a] = b.dataset.p.split(",");
  $("tempF").value = t; $("rh").value = h; $("surf").value = s; $("area").value = a;
  run();
}));
run();
