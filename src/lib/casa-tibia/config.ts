/**
 * Valores del negocio de Casa Tibia.
 * Cambia aquí los montos: el resto de la app los lee desde este archivo.
 */

/** Valor de 1 UF en pesos chilenos. */
export const VALOR_UF = 41_550;

/** Precio de 1 m³ de leña en pesos. */
export const PRECIO_M3_LENA = 50_000;

/** Gasto anual de calefacción cuando no saben o no usan leña. */
export const GASTO_ANUAL_POR_DEFECTO = 581_000;

/** Parte del gasto de calefacción que se ahorra con las tres mejoras (en %). */
export const AHORRO_CON_MEJORAS_PCT = 40;

/** Subsidio térmico DS 27. */
export const SUBSIDIO = {
  nombre: "DS 27",
  montoMaximoUF: 362,
  anioMaximoPermiso: 2009,
  metrosMaximos: 140,
  avaluoMaximoUF: 1_375,
  ahorroMinimoUF: 3,
  ahorroMinimoMayores60UF: 1,
} as const;

/** Paquetes de obra directa (Camino B). */
export const PAQUETES = {
  veranoDesdeUF: 60,
  completoUF: 200,
} as const;

/** Costo de cada mejora (UF) y qué parte del gasto anual ahorra (en %). Suman el 40%. */
export const MEJORAS = {
  techo: { costoUF: 60, ahorroPct: 20 },
  ventanas: { costoUF: 80, ahorroPct: 15 },
  ventilacion: { costoUF: 30, ahorroPct: 5 },
} as const;

/** m³ de leña que se usan para calcular el gasto en cada tramo de respuesta. */
export const M3_POR_TRAMO = {
  "1a3": 2,
  "4a6": 5,
  mas6: 8,
} as const;

/** Duración de la pantalla "Revisando tu casa" (milisegundos). */
export const DURACION_REVISION_MS = 4_800;
