import { categoryIcon } from "./categories";
import type { Gift } from "./types";
import { h, money } from "./utils";

const STATUS_LABEL = { pendiente: "Pendiente", comprado: "Conseguido", descartado: "Descartado" } as const;
const PRIORITY_LABEL = { alta: "Prioridad alta", media: "Prioridad media", baja: "Prioridad baja" } as const;

export function giftCard(g: Gift): HTMLElement {
  const image = h("div", { class: "gift-image" });
  if (g.image) {
    const img = h("img", { src: g.image, alt: "", loading: "lazy" });
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => image.replaceChildren(h("span", {}, categoryIcon(g.category))), { once: true });
    image.append(img);
  } else {
    image.append(h("span", {}, categoryIcon(g.category)));
  }

  const meta = h(
    "div",
    { class: "gift-meta" },
    h("span", {}, g.category),
    h("span", { class: `badge status-${g.status}` }, STATUS_LABEL[g.status]),
  );

  const priority = h("span", { class: `badge prio-${g.priority}` }, PRIORITY_LABEL[g.priority]);

  const actions = h("div", { class: "gift-actions" });
  if (g.url) {
    actions.append(h("a", { class: "mini-btn", href: g.url, target: "_blank", rel: "noopener noreferrer" }, "Ver producto ↗"));
  }
  actions.append(
    h("button", { class: "mini-btn", type: "button", "data-edit": g.id }, "Editar"),
    h("button", { class: "mini-btn", type: "button", "data-toggle-bought": g.id }, g.status === "comprado" ? "Reabrir" : "Conseguido ✓"),
    h("button", { class: "mini-btn heart", type: "button", "data-fav": g.id, "aria-pressed": g.favorite, "aria-label": g.favorite ? "Quitar de favoritos" : "Añadir a favoritos" }, g.favorite ? "♥" : "♡"),
    h("button", { class: "mini-btn", type: "button", "data-delete": g.id }, "Eliminar"),
  );

  return h(
    "article",
    { class: "gift-card" },
    image,
    h(
      "div",
      { class: "gift-body" },
      meta,
      h("h3", {}, g.name),
      h("p", {}, g.description || "Un deseo por cumplir."),
      h("div", { class: "gift-price" }, money(g.price), " ", priority),
      actions,
    ),
  );
}
