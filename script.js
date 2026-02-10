(function () {
"use strict";

// Helpers
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// 1) Récup éléments 
const cardsWrap =
$('[data-js="menuCards"]') || $(".cards-container");

if (!cardsWrap) return;

const cards = $$(".card.card-menu", cardsWrap);

// Inputs filtres (IDs recommandés)
const priceMaxInput = $("#filter-price-max"); // input number
const rangeSelect = $("#filter-range"); // select (ex: "0-10", "10-20", "20+")
const themeSelect = $("#filter-theme"); // select (ex: "all", "street-food", "event")
const dietSelect = $("#filter-diet"); // select (ex: "all", "classic", "veggie", "halal")
const minPersonsInput = $("#filter-min-persons"); // input number
const resetBtn = $("#filters-reset"); // button
const countEl = $("#menu-count"); // span (optionnel)


function getFilters() {
const priceMax = priceMaxInput ? Number(priceMaxInput.value || "") : null;

const range = rangeSelect ? (rangeSelect.value || "all") : "all";
const theme = themeSelect ? (themeSelect.value || "all") : "all";
const diet = dietSelect ? (dietSelect.value || "all") : "all";

const minPersons = minPersonsInput ? Number(minPersonsInput.value || "") : null;

return { priceMax, range, theme, diet, minPersons };
}

function parseRange(value) {
// formats attendus : "all" | "0-10" | "10-20" | "20+"
if (!value || value === "all") return null;

if (value.includes("+")) {
const min = Number(value.replace("+", "").trim());
return { min, max: Infinity };
}

const [a, b] = value.split("-").map((n) => Number(n.trim()));
if (Number.isFinite(a) && Number.isFinite(b)) return { min: a, max: b };
return null;
}

function cardData(card) {

const theme = (card.dataset.theme || "").toLowerCase();
const diet = (card.dataset.diet || "").toLowerCase();
const minPersons = Number(card.dataset.minPersons || "0");
const price = Number(card.dataset.price || "0");
return { theme, diet, minPersons, price };
}

function matches(card, filters) {
const d = cardData(card);

// prix max
if (filters.priceMax !== null && Number.isFinite(filters.priceMax)) {
if (d.price > filters.priceMax) return false;
}

// fourchette de prix
const r = parseRange(filters.range);
if (r) {
if (d.price < r.min) return false;
if (d.price > r.max) return false;
}

// thème
if (filters.theme && filters.theme !== "all") {
if (d.theme !== filters.theme.toLowerCase()) return false;
}

// régime
if (filters.diet && filters.diet !== "all") {
if (d.diet !== filters.diet.toLowerCase()) return false;
}

// personnes min
if (filters.minPersons !== null && Number.isFinite(filters.minPersons)) {
if (d.minPersons < filters.minPersons) return false;
}

return true;
}

function applyFilters() {
const filters = getFilters();
let shown = 0;

cards.forEach((card) => {
const ok = matches(card, filters);
card.style.display = ok ? "" : "none";
if (ok) shown += 1;
});

if (countEl) countEl.textContent = String(shown);
}

// 2) Events (input/select)
const controls = [priceMaxInput, rangeSelect, themeSelect, dietSelect, minPersonsInput].filter(Boolean);
controls.forEach((el) => {
el.addEventListener("input", applyFilters);
el.addEventListener("change", applyFilters);
});

// 3) Reset
if (resetBtn) {
resetBtn.addEventListener("click", (e) => {
e.preventDefault();
if (priceMaxInput) priceMaxInput.value = "";
if (rangeSelect) rangeSelect.value = "all";
if (themeSelect) themeSelect.value = "all";
if (dietSelect) dietSelect.value = "all";
if (minPersonsInput) minPersonsInput.value = "";
applyFilters();
});
}

// 4) Init
applyFilters();
})();

const btnLogin = document.querySelector("#btn-login");

if (btnLogin) {
btnLogin.addEventListener("click", () => {
const email = document.querySelector("#login-email");
const password = document.querySelector("#login-password");
const msg = document.querySelector("#login-message");

const emailVal = email ? email.value.trim() : "";
const passVal = password ? password.value.trim() : "";

if (!emailVal || !passVal) {
if (msg) msg.textContent = "Veuillez remplir l’email et le mot de passe.";
return;
}

if (msg) msg.textContent = "Connexion réussie Redirection…";
setTimeout(() => {
window.location.href = "menu.html";
}, 600);
});
}

(() => {
const container = document.querySelector(".cards-container");
if (!container) return;

const cards = Array.from(container.querySelectorAll(".card-menu"));

const priceMax = document.querySelector("#filter-price-max");
const range = document.querySelector("#filter-range");
const theme = document.querySelector("#filter-theme");
const diet = document.querySelector("#filter-diet");
const persons = document.querySelector("#filter-min-persons");
const reset = document.querySelector("#filters-reset");
const count = document.querySelector("#menu-count");

const parseRange = (v) => {
if (!v || v === "all") return null;
if (v.includes("+")) return { min: Number(v.replace("+", "")), max: Infinity };
const [a, b] = v.split("-").map((n) => Number(n));
return { min: a, max: b };
};

const getVal = (el) => (el ? el.value : null);

const apply = () => {
const max = Number(getVal(priceMax));
const r = parseRange(getVal(range));
const t = (getVal(theme) || "all").toLowerCase();
const d = (getVal(diet) || "all").toLowerCase();
const p = Number(getVal(persons));

let shown = 0;

cards.forEach((card) => {
const cTheme = (card.dataset.theme || "").toLowerCase();
const cDiet = (card.dataset.diet || "").toLowerCase();
const cPrice = Number(card.dataset.price || "0");
const cMin = Number(card.dataset.minPersons || "0");

let ok = true;

if (Number.isFinite(max) && max > 0 && cPrice > max) ok = false;
if (r && (cPrice < r.min || cPrice > r.max)) ok = false;
if (t !== "all" && cTheme !== t) ok = false;
if (d !== "all" && cDiet !== d) ok = false;
if (Number.isFinite(p) && p > 0 && cMin < p) ok = false;

card.style.display = ok ? "" : "none";
if (ok) shown += 1;
});

if (count) count.textContent = String(shown);
};

[priceMax, range, theme, diet, persons].filter(Boolean).forEach((el) => {
el.addEventListener("input", apply);
el.addEventListener("change", apply);
});

if (reset) {
reset.addEventListener("click", (e) => {
e.preventDefault();
if (priceMax) priceMax.value = "";
if (range) range.value = "all";
if (theme) theme.value = "all";
if (diet) diet.value = "all";
if (persons) persons.value = "";
apply();
});
}

apply();
})();

