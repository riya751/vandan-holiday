const $ = id => document.getElementById(id);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = s => String(s || "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let trips = load("vh_trips", []);
let prices = load("vh_prices", {});

function row(t) {
  const late = new Date(t.when) <= new Date();
  return `<div class="trip ${late && !t.done ? "alert" : ""} ${t.done ? "done" : ""}">
    <div><b>${esc(t.place)}</b><br>${esc(new Date(t.when).toLocaleString("en-IN"))}<br>${esc(t.customer)} ${esc(t.note)}</div>
    <div><button data-act="done" data-id="${Number(t.id)}">${t.done ? "Undo" : "Done"}</button>
    <button data-act="cal" data-id="${Number(t.id)}">Calendar</button>
    <button data-act="del" data-id="${Number(t.id)}">Delete</button></div></div>`;
}
function render() {
  trips.sort((a, b) => new Date(a.when) - new Date(b.when));
  const end = new Date(); end.setHours(23, 59, 59, 999);
  const due = trips.filter(t => !t.done && new Date(t.when) <= end);
  $("due").innerHTML = due.map(row).join("") || "<p>Aaj koi pending kaam nahi.</p>";
  $("trips").innerHTML = trips.map(row).join("") || "<p>Abhi koi schedule nahi.</p>";
}
function check() {
  trips.forEach(t => {
    if (!t.done && !t.notified && new Date(t.when) <= new Date()) {
      t.notified = true; save("vh_trips", trips);
      const msg = `Jane ka time ho gaya: ${t.place}`;
      if ("Notification" in window && Notification.permission === "granted") {
        try { new Notification("Vandan Holiday", { body: msg }); } catch { alert(msg); }
      } else alert(msg);
    }
  });
  render();
}
function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text]));
  a.download = name; a.click();
}
$("tripForm").addEventListener("submit", e => {
  e.preventDefault();
  trips.push({ ...Object.fromEntries(new FormData(e.target)), id: Date.now(), done: false });
  save("vh_trips", trips); e.target.reset(); check();
});
document.addEventListener("click", e => {
  const { act, id } = e.target.dataset;
  if (!act) return;
  const t = trips.find(x => x.id === Number(id));
  if (act === "done") t.done = !t.done;
  if (act === "del") { if (!confirm("Delete karna hai?")) return; trips = trips.filter(x => x !== t); }
  if (act === "cal") {
    const z = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
    const clean = s => String(s || "").replace(/[\r\n]+/g, " ").replace(/([,;\\])/g, "\\$1");
    const start = new Date(t.when);
    download("trip.ics", ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Vandan Holiday//EN","BEGIN:VEVENT",
      `UID:${t.id}@vandan`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(start)}`,
      `DTEND:${z(new Date(start.getTime() + 3600000))}`, `SUMMARY:${clean(t.place)}`,
      "BEGIN:VALARM","TRIGGER:-PT1H","ACTION:DISPLAY","DESCRIPTION:Reminder","END:VALARM",
      "END:VEVENT","END:VCALENDAR"].join("\r\n"));
    return;
  }
  save("vh_trips", trips); render();
});
PACKAGES.forEach(p => {
  const label = document.createElement("label");
  label.textContent = `${p.name} price (₹ per person)`;
  const input = document.createElement("input");
  input.type = "number"; input.min = 0; input.value = prices[p.id] ?? "";
  input.addEventListener("input", () => { prices[p.id] = input.value; save("vh_prices", prices); });
  label.append(input); $("prices").append(label);
});
$("notify").onclick = () => "Notification" in window
  ? Notification.requestPermission().then(r => alert("Notification: " + r))
  : alert("Is browser me notification support nahi hai.");
$("export").onclick = () => download("vandan-backup.json", JSON.stringify({ trips, prices }));
$("import").onchange = async e => {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(d.trips)) throw 0;
    save("vh_trips", d.trips); save("vh_prices", d.prices || {}); location.reload();
  } catch { alert("Galat backup file."); }
};
check(); setInterval(check, 30000);
