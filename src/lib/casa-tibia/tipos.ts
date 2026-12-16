export type Anio = "antes1990" | "1990a2009" | "2010omas" | "nose";
export type Metros = "menos50" | "50a80" | "80a140" | "mas140" | "nose";
export type Muros = "ladrillo" | "madera" | "concreto" | "mixta" | "nose";
export type Lena = "nada" | "1a3" | "4a6" | "mas6" | "nose";
export type Calor = "mucho" | "aveces" | "no";

/** Respuestas a las cinco preguntas. null = todavía sin responder. */
export interface Respuestas {
  anio: Anio | null;
  metros: Metros | null;
  muros: Muros | null;
  lena: Lena | null;
  calor: Calor | null;
}

export const RESPUESTAS_VACIAS: Respuestas = {
  anio: null,
  metros: null,
  muros: null,
  lena: null,
  calor: null,
};

export type Comuna = "Linares" | "Talca" | "Curicó" | "Maule" | "Otra";
export const COMUNAS: Comuna[] = ["Linares", "Talca", "Curicó", "Maule", "Otra"];

export type FotoId = "fachada" | "techo" | "ventana" | "muro" | "calefactor" | "pieza";

export type Nivel = "urgente" | "importante" | "bien";

export type IconoHallazgo =
  | "techo"
  | "ventana"
  | "humedad"
  | "calefactor"
  | "muros"
  | "sol"
  | "sombra"
  | "viento";

export interface Hallazgo {
  id: string;
  icono: IconoHallazgo;
  titulo: string;
  frase: string;
  nivel: Nivel;
}

export interface Mejora {
  id: "techo" | "ventanas" | "ventilacion";
  titulo: string;
  detalle: string;
  costoUF: number;
  ahorroAnual: number;
}

export interface Ahorro {
  gastoHoy: number;
  gastoConMejoras: number;
  ahorroAnual: number;
  ahorroUF: number;
}

export type EstadoSubsidio = "probable" | "no" | "revisar";

export interface Diagnostico {
  invierno: Hallazgo[];
  verano: Hallazgo[];
  mejoras: Mejora[];
  ahorro: Ahorro;
  subsidio: EstadoSubsidio;
}
