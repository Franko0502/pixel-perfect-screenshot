import type { FotoId, Respuestas } from "./tipos";

export interface FotoGuiada {
  id: FotoId;
  titulo: string;
  instruccion: string;
}

export const FOTOS: FotoGuiada[] = [
  { id: "fachada", titulo: "Fachada", instruccion: "Párate en la vereda y saca la casa completa." },
  {
    id: "techo",
    titulo: "Techo o entretecho",
    instruccion:
      "Si puedes, abre la tapa del entretecho y saca una foto con flash. Si no, saca el techo desde afuera.",
  },
  {
    id: "ventana",
    titulo: "Una ventana",
    instruccion: "Acércate a la ventana más grande y saca el marco.",
  },
  {
    id: "muro",
    titulo: "El muro más húmedo",
    instruccion: "El muro con manchas o moho, si hay.",
  },
  {
    id: "calefactor",
    titulo: "El calefactor",
    instruccion: "La estufa o el aparato que usan para calentar.",
  },
  {
    id: "pieza",
    titulo: "La pieza más fría o más calurosa",
    instruccion: "Párate en la puerta y saca la pieza completa.",
  },
];

export interface Pregunta {
  id: keyof Respuestas;
  titulo: string;
  opciones: { valor: string; etiqueta: string }[];
}

export const PREGUNTAS: Pregunta[] = [
  {
    id: "anio",
    titulo: "¿De qué año es la casa?",
    opciones: [
      { valor: "antes1990", etiqueta: "Antes de 1990" },
      { valor: "1990a2009", etiqueta: "1990 a 2009" },
      { valor: "2010omas", etiqueta: "2010 o después" },
      { valor: "nose", etiqueta: "No sé" },
    ],
  },
  {
    id: "metros",
    titulo: "¿Cuántos metros cuadrados tiene?",
    opciones: [
      { valor: "menos50", etiqueta: "Menos de 50" },
      { valor: "50a80", etiqueta: "50 a 80" },
      { valor: "80a140", etiqueta: "80 a 140" },
      { valor: "mas140", etiqueta: "Más de 140" },
      { valor: "nose", etiqueta: "No sé" },
    ],
  },
  {
    id: "muros",
    titulo: "¿De qué material son los muros?",
    opciones: [
      { valor: "ladrillo", etiqueta: "Ladrillo" },
      { valor: "madera", etiqueta: "Madera" },
      { valor: "concreto", etiqueta: "Concreto" },
      { valor: "mixta", etiqueta: "Mixta (ladrillo abajo, madera o siding arriba)" },
      { valor: "nose", etiqueta: "No sé" },
    ],
  },
  {
    id: "lena",
    titulo: "¿Cuánta leña compran al año?",
    opciones: [
      { valor: "nada", etiqueta: "Nada (usamos gas, pellet o luz)" },
      { valor: "1a3", etiqueta: "1 a 3 m³" },
      { valor: "4a6", etiqueta: "4 a 6 m³" },
      { valor: "mas6", etiqueta: "Más de 6 m³" },
      { valor: "nose", etiqueta: "No sé" },
    ],
  },
  {
    id: "calor",
    titulo: "¿Pasan calor en verano dentro de la casa?",
    opciones: [
      { valor: "mucho", etiqueta: "Mucho" },
      { valor: "aveces", etiqueta: "A veces" },
      { valor: "no", etiqueta: "No" },
    ],
  },
];

export const MENSAJES_REVISION = [
  "Mirando tus fotos…",
  "Revisando el sol de tu techo…",
  "Viendo desde dónde sopla el viento…",
  "Calculando tu ahorro…",
];

export const NOMBRES_PASOS = ["Dirección", "Fotos", "Preguntas", "Revisión", "Resultado"];
