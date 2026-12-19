/** Atajo tipado para getElementById; lanza error claro si falta el elemento. */
export function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Falta el elemento #${id} en index.html`);
  return el as T;
}

/** Acepta solo URLs http(s). Evita esquemas peligrosos como javascript: o data:. */
export function safeHttpUrl(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const u = new URL(value.trim());
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

export const money = (n: number): string =>
  (Number(n) || 0).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

/** randomUUID solo existe en contextos seguros (https/localhost); con alternativa. */
export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

type Attrs = Record<string, string | number | boolean | undefined>;

/** Crea elementos con textContent (nunca innerHTML): imposible inyectar HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string | null | false)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k === "class") el.className = String(v);
    else if (k.startsWith("data-") || k.startsWith("aria-") || k === "href" || k === "src" || k === "alt" || k === "type" || k === "target" || k === "rel" || k === "loading")
      el.setAttribute(k, v === true ? "" : String(v));
    else (el as unknown as Record<string, unknown>)[k] = v;
  }
  for (const c of children) {
    if (c === null || c === false) continue;
    el.append(c);
  }
  return el;
}
