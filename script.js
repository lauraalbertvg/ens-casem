// Compte enrere fins al 12 de juny de 2027 a les 16:30 (hora d'estiu, UTC+2)
const WEDDING = new Date("2027-06-12T16:30:00+02:00");

function pad(n) { return String(n).padStart(2, "0"); }

function tick() {
  const diff = WEDDING - new Date();
  const el = document.getElementById("countdown");
  if (diff <= 0) {
    el.innerHTML = '<p class="script" style="font-size:56px;margin:0">Avui és el dia!</p>';
    return;
  }
  const s = Math.floor(diff / 1000);
  document.getElementById("cd-days").textContent = Math.floor(s / 86400);
  document.getElementById("cd-hours").textContent = pad(Math.floor(s / 3600) % 24);
  document.getElementById("cd-mins").textContent = pad(Math.floor(s / 60) % 60);
  document.getElementById("cd-secs").textContent = pad(s % 60);
  setTimeout(tick, 1000);
}
tick();

// La barra de navegació apareix quan baixes de la portada
const nav = document.querySelector(".nav");
const hero = document.querySelector(".hero");
new IntersectionObserver(([e]) => nav.classList.toggle("is-visible", !e.isIntersecting), { threshold: 0.15 })
  .observe(hero);

/* =========================================================
   FORMULARI DE CONFIRMACIÓ
   Les respostes s'envien a un Google Forms (i d'allà a un
   Full de càlcul). Quan tingueu el Google Forms creat, ompliu
   aquests valors (vegeu el README):
   ========================================================= */
const GOOGLE_FORM = {
  // Ex.: "https://docs.google.com/forms/d/e/1FAIpQLS.../formResponse"
  action: "https://docs.google.com/forms/d/e/1FAIpQLSe8JJTRG0z08VgY6cT8EWTs9CwAxMXd5PlAEOl0uj2N6_5Z0Q/formResponse",
  fields: {
    nom:         "entry.1075503026", // Nom i cognoms
    assistencia: "entry.1334130188", // Vindràs?
    adults:      "entry.258291847",  // Adults
    nens:        "entry.74005905",   // Nens
    persones:    "entry.990507568",  // Persones (nom i al·lèrgies de cadascú)
    alergies:    "entry.823364101",  // Resum d'al·lèrgies
    missatge:    "entry.172224911",  // Missatge per als nuvis
  },
};

const SI = "Sí, hi seré!";
const form = document.getElementById("rsvp");
const siBlock = document.getElementById("rsvp-si");
const errorEl = document.getElementById("rsvp-error");
const peopleEl = document.getElementById("people");
const nomInput = form.elements.nom;

function clampCount(input, min) {
  const n = parseInt(input.value, 10);
  return Number.isFinite(n) ? Math.min(10, Math.max(min, n)) : min;
}

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// Crea una fitxa (nom + al·lèrgies) per a cada adult i cada nen,
// conservant el que ja s'hagi escrit si es canvia el nombre.
function renderPeople() {
  const saved = {};
  peopleEl.querySelectorAll("[data-key]").forEach((el) => { saved[el.dataset.key] = el.value; });

  const adults = clampCount(form.elements.adults, 1);
  const nens = clampCount(form.elements.nens, 0);
  const list = [];
  for (let i = 1; i <= adults; i++) list.push({ id: `a${i}`, title: i === 1 ? "Tu" : `Adult ${i}`, me: i === 1 });
  for (let i = 1; i <= nens; i++) list.push({ id: `n${i}`, title: `Nen/a ${i}` });

  peopleEl.innerHTML = list.map((p) => `
    <div class="person" data-person="${p.id}" data-title="${p.title}">
      <p class="person__title">${p.title}</p>
      <label class="field">
        <span>Nom i cognoms</span>
        <input type="text" data-key="${p.id}-nom" ${p.me ? "data-me" : ""}
               value="${escapeHtml(p.me ? nomInput.value : saved[`${p.id}-nom`] || "")}">
      </label>
      <label class="field">
        <span>Al·lèrgies, intoleràncies i restriccions alimentàries</span>
        <input type="text" data-key="${p.id}-alergies" placeholder="Cap"
               value="${escapeHtml(saved[`${p.id}-alergies`] || "")}">
      </label>
    </div>`).join("");
}

form.addEventListener("change", (e) => {
  if (e.target.name === "assistencia") {
    siBlock.hidden = e.target.value !== SI;
    document.getElementById("nom-field").hidden = e.target.value === SI;
    if (!siBlock.hidden && !peopleEl.children.length) renderPeople();
  }
});
form.elements.adults.addEventListener("input", renderPeople);
form.elements.nens.addEventListener("input", renderPeople);
// El nom de dalt i el de la fitxa "Tu" són el mateix: s'escrigui on s'escrigui, es copia a l'altre.
nomInput.addEventListener("input", () => {
  const me = peopleEl.querySelector("[data-me]");
  if (me) me.value = nomInput.value;
});
peopleEl.addEventListener("input", (e) => {
  if (e.target.matches("[data-me]")) nomInput.value = e.target.value;
});

function showError(msg) { errorEl.textContent = msg; errorEl.hidden = !msg; }

function collectPeople() {
  return [...peopleEl.querySelectorAll(".person")].map((el) => ({
    title: el.dataset.title,
    nom: el.querySelector('[data-key$="-nom"]').value.trim(),
    alergies: el.querySelector('[data-key$="-alergies"]').value.trim(),
  }));
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ve = (form.querySelector('[name="assistencia"]:checked') || {}).value;
  if (!ve) return showError("Si us plau, digues-nos si vindràs.");
  // Si ve, el nom és el de la fitxa "Tu"; si no, el del camp "Nom i cognoms".
  const me = peopleEl.querySelector("[data-me]");
  const nom = (ve === SI && me ? me.value : nomInput.value).trim();
  if (!nom) return showError("Si us plau, escriu el teu nom.");

  const values = { nom, assistencia: ve, missatge: form.elements.missatge.value.trim() };
  if (ve === SI) {
    const people = collectPeople();
    const sense = people.find((p) => !p.nom);
    if (sense) return showError(`Si us plau, escriu el nom de: ${sense.title}.`);
    values.adults = String(clampCount(form.elements.adults, 1));
    values.nens = String(clampCount(form.elements.nens, 0));
    values.persones = people
      .map((p) => `${p.title === "Tu" ? "Adult 1" : p.title}: ${p.nom} — Al·lèrgies: ${p.alergies || "cap"}`)
      .join("\n");
    values.alergies = people.filter((p) => p.alergies && !/^cap$/i.test(p.alergies))
      .map((p) => `${p.nom}: ${p.alergies}`).join("\n") || "Cap";
  }
  showError("");

  if (!GOOGLE_FORM.action) {
    return showError("El formulari encara no està connectat. Torna-ho a provar d'aquí a uns dies!");
  }

  const body = new URLSearchParams();
  for (const [key, entry] of Object.entries(GOOGLE_FORM.fields)) {
    if (values[key]) body.append(entry, values[key]);
  }

  const btn = form.querySelector("button");
  btn.disabled = true; btn.textContent = "Enviant…";
  try {
    // Google Forms no retorna resposta llegible des d'una altra web (no-cors);
    // si no hi ha error de xarxa, la resposta s'ha enviat.
    await fetch(GOOGLE_FORM.action, { method: "POST", mode: "no-cors", body });
    form.hidden = true;
    const first = nom.split(" ")[0];
    document.getElementById("rsvp-thanks-msg").textContent =
      ve === SI ? `Ens fa molta il·lusió, ${first}! Ens veiem el 12 de juny.`
                : `Et trobarem a faltar, ${first}. Gràcies per avisar-nos!`;
    document.getElementById("rsvp-thanks").hidden = false;
  } catch {
    showError("No s'ha pogut enviar. Comprova la connexió i torna-ho a provar.");
    btn.disabled = false; btn.textContent = "Enviar confirmació";
  }
});

// Botó per copiar el número de compte
const copyBtn = document.getElementById("copy-iban");
copyBtn.addEventListener("click", async () => {
  const iban = document.getElementById("iban").textContent.replace(/\s+/g, "");
  try {
    await navigator.clipboard.writeText(iban);
    copyBtn.textContent = "Copiat!";
  } catch {
    copyBtn.textContent = "No s'ha pogut copiar";
  }
  setTimeout(() => { copyBtn.textContent = "Copiar"; }, 2000);
});