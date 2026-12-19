export type Priority = "alta" | "media" | "baja";
export type Status = "pendiente" | "comprado" | "descartado";

export interface Gift {
  id: string;
  name: string;
  category: string;
  price: number;
  url: string;
  image: string;
  description: string;
  priority: Priority;
  status: Status;
  favorite: boolean;
  created: number;
}

export type ViewName = "inicio" | "catalogo" | "favoritos" | "estadisticas";
