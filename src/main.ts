import "./style.css";
import { initAmbient } from "./ambient";
import { initAudio } from "./audio";
import { giftCard } from "./cards";
import { CATEGORIES, DEFAULT_CATEGORY } from "./categories";
import { exportJson, loadGifts, parseImport, saveGifts } from "./storage";
import type { Gift, Priority, Status, ViewName } from "./types";
import { $, h, money, newId, safeHttpUrl } from "./utils";

// ───────────── Estado ─────────────
let gifts: Gift[] = loadGifts();
let activeCategory = "";
let lastFocus: HTMLElement | null = null;

const VIEWS: readonly ViewName[] = ["inicio", "catalogo", "favoritos", "estadisticas"];
const PRIORITY_RANK: Record<Priority, number> = { alta: 0, media: 1, baja: 2 };

// ───────────── Utilidades de interfaz ─────────────
let toastTimer = 0;
function toast(message: string): void {
  const t = $("toast");
  t.textContent = message;
  t.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (t.hidden = true), 4500);
}

function persist(): void {
  if (!saveGifts(gifts)) {
    toast("No se pudo guardar en este navegador (¿almacenamiento lleno o modo privado?). Exporta una copia.");
  }
  render();
}

// ───────────── Vistas ─────────────
function setView(view: ViewName): void {
  document.querySelectorAll<HTMLElement>(".view").forEach((v) => v.classList.toggle("active-view", v.id === `view-${view}`));
  document.querySelectorAll<HTMLElement>(".nav-link").forEach((b) => {
    const on = b.dataset.view === view;
    b.classList.toggle("active", on);
    if (on) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (location.hash !== `#${view}`) history.replaceState(null, "", `#${view}`);
}

function viewFromHash(): ViewName {
  const v = location.hash.slice(1) as ViewName;
  return VIEWS.includes(v) ? v : "inicio";
}

// ───────────── Filtros y render ─────────────
function filtered(): Gift[] {
  const q = $<HTMLInputElement>("search").value.trim().toLowerCase();
  const cat = $<HTMLSelectElement>("category-filter").value;
  const status = $<HTMLSelectElement>("status-filter").value;
  const prio = $<HTMLSelectElement>("priority-filter").value;
  const sort = $<HTMLSelectElement>("sort").value;

  const list = gifts.filter(
    (g) =>
      (!q || `${g.name} ${g.description} ${g.category}`.toLowerCase().includes(q)) &&
      (!cat || g.category === cat) &&
      (!activeCategory || g.category === activeCategory) &&
      (!status || g.status === status) &&
      (!prio || g.priority === prio),
  );

  const by: Record<string, (a: Gift, b: Gift) => number> = {
    recientes: (a, b) => b.created - a.created,
    antiguos: (a, b) => a.created - b.created,
    prioridad: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.created - a.created,
    "precio-asc": (a, b) => a.price - b.price,
    "precio-desc": (a, b) => b.price - a.price,
    nombre: (a, b) => a.name.localeCompare(b.name, "es"),
  };
  return list.sort(by[sort] ?? by.recientes!);
}

function fill(containerId: string, list: Gift[]): void {
  $(containerId).replaceChildren(...list.map(giftCard));
}

function render(): void {
  const list = filtered();
  fill("gift-grid", list);
  $("empty-state").hidden = list.length > 0;
  $("empty-title").textContent = gifts.length ? "No hay resultados" : "Aún no hay deseos aquí";
  $("empty-text").textContent = gifts.length ? "Prueba con otros filtros o con otra búsqueda." : "Añade algo que te haga ilusión y empieza tu colección.";
  $("result-count").textContent = `${list.length} de ${gifts.length}`;

  const favs = gifts.filter((g) => g.favorite);
  fill("favorite-grid", favs);
  $("favorite-empty").hidden = favs.length > 0;

  const pending = gifts.filter((g) => g.status === "pendiente");
  const sum = (arr: Gift[]): number => arr.reduce((a, g) => a + g.price, 0);
  $("home-count").textContent = String(gifts.length);
  $("home-favs").textContent = String(favs.length);
  $("stat-total").textContent = String(gifts.length);
  $("stat-favs").textContent = String(favs.length);
  $("stat-bought").textContent = String(gifts.filter((g) => g.status === "comprado").length);
  $("stat-budget").textContent = money(sum(pending));
  $("stat-spent").textContent = money(sum(gifts.filter((g) => g.status === "comprado")));
}

function fillCategories(): void {
  const opts = CATEGORIES.map((c) => h("option", { value: c.name }, c.name));
  $("category-filter").replaceChildren(h("option", { value: "" }, "Todas las categorías"), ...opts.map((o) => o.cloneNode(true)));
  $("gift-category").replaceChildren(...opts.map((o) => o.cloneNode(true)));
  $("category-chips").replaceChildren(
    h("button", { class: "chip active", type: "button", "data-cat": "" }, "Todas"),
    ...CATEGORIES.map((c) => h("button", { class: "chip", type: "button", "data-cat": c.name }, `${c.icon} ${c.name}`)),
  );
}

// ───────────── Modal accesible ─────────────
const modal = (): HTMLElement => $("gift-modal");

function openModal(g: Gift | null = null): void {
  lastFocus = document.activeElement as HTMLElement | null;
  $<HTMLFormElement>("gift-form").reset();
  $<HTMLInputElement>("gift-id").value = g?.id ?? "";
  $("modal-title").replaceChildren(g ? "Editar " : "Nuevo ", h("em", {}, "deseo"));
  $<HTMLSelectElement>("gift-category").value = g?.category ?? DEFAULT_CATEGORY;
  if (g) {
    $<HTMLInputElement>("gift-name").value = g.name;
    $<HTMLInputElement>("gift-price").value = g.price ? String(g.price) : "";
    $<HTMLInputElement>("gift-url").value = g.url;
    $<HTMLInputElement>("gift-image").value = g.image;
    $<HTMLTextAreaElement>("gift-description").value = g.description;
    $<HTMLSelectElement>("gift-priority").value = g.priority;
    $<HTMLSelectElement>("gift-status").value = g.status;
  }
  modal().hidden = false;
  document.body.style.overflow = "hidden";
  $("gift-name").focus();
}

function closeModal(): void {
  modal().hidden = true;
  document.body.style.overflow = "";
  lastFocus?.focus();
}

function trapFocus(e: KeyboardEvent): void {
  if (e.key !== "Tab" || modal().hidden) return;
  const items = [...modal().querySelectorAll<HTMLElement>("button,input,select,textarea,a[href]")].filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function submitForm(e: SubmitEvent): void {
  e.preventDefault();
  const id = $<HTMLInputElement>("gift-id").value;
  const old = gifts.find((g) => g.id === id);
  const url = $<HTMLInputElement>("gift-url").value;
  const image = $<HTMLInputElement>("gift-image").value;
  if ((url && !safeHttpUrl(url)) || (image && !safeHttpUrl(image))) {
    toast("Los enlaces deben empezar por http:// o https://");
    return;
  }
  const item: Gift = {
    id: old?.id ?? newId(),
    name: $<HTMLInputElement>("gift-name").value.trim(),
    category: $<HTMLSelectElement>("gift-category").value,
    price: Math.max(0, Number($<HTMLInputElement>("gift-price").value) || 0),
    url: safeHttpUrl(url),
    image: safeHttpUrl(image),
    description: $<HTMLTextAreaElement>("gift-description").value.trim(),
    priority: $<HTMLSelectElement>("gift-priority").value as Priority,
    status: $<HTMLSelectElement>("gift-status").value as Status,
    favorite: old?.favorite ?? false,
    created: old?.created ?? Date.now(),
  };
  gifts = old ? gifts.map((g) => (g.id === id ? item : g)) : [item, ...gifts];
  closeModal();
  persist();
}

// ───────────── Eventos ─────────────
function onClick(e: MouseEvent): void {
  const t = e.target as Element;
  const q = <T extends HTMLElement>(sel: string): T | null => t.closest<T>(sel);
  const find = (id?: string): Gift | undefined => gifts.find((g) => g.id === id);

  const edit = q("[data-edit]");
  if (edit) { const g = find(edit.dataset.edit); if (g) openModal(g); return; }

  const fav = q("[data-fav]");
  if (fav) { const g = find(fav.dataset.fav); if (g) { g.favorite = !g.favorite; persist(); } return; }

  const bought = q("[data-toggle-bought]");
  if (bought) { const g = find(bought.dataset.toggleBought); if (g) { g.status = g.status === "comprado" ? "pendiente" : "comprado"; persist(); } return; }

  const del = q("[data-delete]");
  if (del) {
    const g = find(del.dataset.delete);
    if (g && confirm(`¿Eliminar «${g.name}» de tu lista?`)) { gifts = gifts.filter((x) => x.id !== g.id); persist(); }
    return;
  }

  const chip = q("[data-cat]");
  if (chip) {
    activeCategory = chip.dataset.cat ?? "";
    $<HTMLSelectElement>("category-filter").value = activeCategory;
    document.querySelectorAll<HTMLElement>(".chip").forEach((b) => b.classList.toggle("active", b === chip));
    render();
    setView("catalogo");
    return;
  }

  const go = q("[data-go]");
  if (go) { setView(go.dataset.go as ViewName); return; }
  const nav = q("[data-view]");
  if (nav) setView(nav.dataset.view as ViewName);
}

function init(): void {
  fillCategories();
  render();
  setView(viewFromHash());

  document.addEventListener("click", onClick);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal().hidden) closeModal(); trapFocus(e); });
  window.addEventListener("hashchange", () => setView(viewFromHash()));
  ["add-open", "add-open-2", "add-open-3", "empty-add"].forEach((id) => $(id).addEventListener("click", () => openModal()));
  $("modal-close").addEventListener("click", closeModal);
  $("modal-cancel").addEventListener("click", closeModal);
  modal().addEventListener("click", (e) => { if (e.target === modal()) closeModal(); });
  $<HTMLFormElement>("gift-form").addEventListener("submit", submitForm);

  $("search").addEventListener("input", render);
  ["status-filter", "priority-filter", "sort"].forEach((id) => $(id).addEventListener("change", render));
  $("category-filter").addEventListener("change", () => {
    activeCategory = "";
    document.querySelectorAll<HTMLElement>(".chip").forEach((b) => b.classList.toggle("active", !b.dataset.cat));
    render();
  });

  $("export-data").addEventListener("click", () => exportJson(gifts));
  $<HTMLInputElement>("import-data").addEventListener("change", async (e) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      const list = await parseImport(file);
      if (confirm(`Se encontraron ${list.length} deseos. ¿Sustituir tu lista actual por esta copia?`)) {
        gifts = list;
        persist();
        toast("Copia importada correctamente.");
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "El archivo no parece una copia válida.");
    }
  });

  initAudio();
  initAmbient();
}

init();