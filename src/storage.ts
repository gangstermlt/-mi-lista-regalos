import { CATEGORIES, DEFAULT_CATEGORY } from "./categories";
import type { Gift, Priority, Status } from "./types";
import { newId, safeHttpUrl } from "./utils";

const KEY = "mi-refugio-regalos";

const PRIORITIES: readonly Priority[] = ["alta", "media", "baja"];
const STATUSES: readonly Status[] = ["pendiente", "comprado", "descartado"];

const str = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Convierte cualquier valor desconocido en un Gift válido, o null si no sirve. */
export function sanitizeGift(raw: unknown): Gift | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const name = str(r.name, 100);
  if (!name) return null;
  const price = Number(r.price);
  const category = str(r.category, 60);
  return {
    id: str(r.id, 80) || newId(),
    name,
    category: CATEGORIES.some((c) => c.name === category) ? category : DEFAULT_CATEGORY,
    price: Number.isFinite(price) && price >= 0 ? price : 0,
    url: safeHttpUrl(r.url),
    image: safeHttpUrl(r.image),
    description: str(r.description, 600),
    priority: PRIORITIES.includes(r.priority as Priority) ? (r.priority as Priority) : "media",
    status: STATUSES.includes(r.status as Status) ? (r.status as Status) : "pendiente",
    favorite: r.favorite === true,
    created: Number.isFinite(Number(r.created)) && Number(r.created) > 0 ? Number(r.created) : Date.now(),
  };
}

export function sanitizeList(raw: unknown): Gift[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Gift[] = [];
  for (const item of raw) {
    const g = sanitizeGift(item);
    if (!g) continue;
    if (seen.has(g.id)) g.id = newId();
    seen.add(g.id);
    out.push(g);
  }
  return out;
}

export function loadGifts(): Gift[] {
  try {
    return sanitizeList(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return [];
  }
}

/** Devuelve false si el navegador no deja guardar (cuota llena, modo privado…). */
export function saveGifts(gifts: Gift[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(gifts));
    return true;
  } catch {
    return false;
  }
}

export function exportJson(gifts: Gift[]): void {
  const blob = new Blob([JSON.stringify(gifts, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `mi-lista-de-regalos-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Lee y valida una copia. Lanza Error si el archivo no contiene ningún deseo válido. */
export async function parseImport(file: File): Promise<Gift[]> {
  if (file.size > 5_000_000) throw new Error("El archivo es demasiado grande.");
  const data: unknown = JSON.parse(await file.text());
  const list = sanitizeList(data);
  if (list.length === 0 && !(Array.isArray(data) && data.length === 0)) {
    throw new Error("El archivo no contiene deseos válidos.");
  }
  return list;
}
