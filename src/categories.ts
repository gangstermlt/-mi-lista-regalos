export interface Category {
  name: string;
  icon: string;
}

export const CATEGORIES: readonly Category[] = [
  { name: "Tecnología", icon: "⌘" },
  { name: "Informática", icon: "▣" },
  { name: "Creatividad", icon: "✿" },
  { name: "Entretenimiento", icon: "♫" },
  { name: "Videojuegos", icon: "▸" },
  { name: "Ropa y accesorios", icon: "◇" },
  { name: "Hogar", icon: "⌂" },
  { name: "Libros", icon: "▤" },
  { name: "Experiencias", icon: "✧" },
  { name: "Otros", icon: "✦" },
];

export const DEFAULT_CATEGORY = "Otros";

export const categoryIcon = (name: string): string =>
  CATEGORIES.find((c) => c.name === name)?.icon ?? "✧";
