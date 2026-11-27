const cards = document.getElementById("cards");
const select = document.getElementById("pkgSelect");
PACKAGES.forEach(p => {
  cards.insertAdjacentHTML("beforeend", `
  <article class="card">
    <div class="pic" style="background-image:url('images/${p.id}.jpg'),url('images/${p.id}.svg')"><span>${p.icon} ${p.name}</span></div>
    <div class="body"><h3>${p.name}</h3><p><b>${p.days}</b></p><p>${p.places}</p>
    <ul>${p.includes.map(i => `<li>${i}</li>`).join("")}</ul>
    <a class="btn" href="#contact" data-id="${p.name}">Inquire Now</a></div>
  </article>`);
  select.add(new Option(p.name, p.name));
});
cards.addEventListener("click", e => { if (e.target.dataset.id) select.value = e.target.dataset.id; });
document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();
  if (!AGENCY.phone) return alert("WhatsApp number abhi set nahi hai (data.js me phone bharo).");
  const f = Object.fromEntries(new FormData(e.target));
  const text = `New Inquiry\nName: ${f.name}\nMobile: ${f.mobile}\nPackage: ${f.pkg}\nDate: ${f.date}\nPeople: ${f.people}\nMessage: ${f.msg}`;
  window.open(`https://wa.me/${AGENCY.phone}?text=${encodeURIComponent(text)}`, "_blank");
});
document.getElementById("foot").textContent =
  [AGENCY.name, AGENCY.address, AGENCY.phone, AGENCY.email].filter(Boolean).join(" | ");

const seen = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) { x.target.classList.add("show"); seen.unobserve(x.target); }
}), { threshold: 0.1 });
document.querySelectorAll(".card,.box").forEach(el => { el.classList.add("reveal"); seen.observe(el); });
