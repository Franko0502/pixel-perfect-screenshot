/**
 * Diagnóstico de Casa Tibia.
 *
 * HOY es SIMULADO: usa reglas simples a partir de las cinco respuestas.
 * Para pasar a IA real basta con reemplazar el interior de `diagnosticar`
 * (o hacerla llamar a un servicio) manteniendo la forma de `Diagnostico`:
 * las pantallas solo leen ese resultado y no conocen las reglas.
 */
import {
  AHORRO_CON_MEJORAS_PCT,
  GASTO_ANUAL_POR_DEFECTO,
  M3_POR_TRAMO,
  MEJORAS,
  PRECIO_M3_LENA,
  VALOR_UF,
} from "./config";
import type {
  Ahorro,
  Diagnostico,
  EstadoSubsidio,
  Hallazgo,
  Mejora,
  Nivel,
  Respuestas,
} from "./tipos";

const ORDEN: Record<Nivel, number> = { urgente: 0, importante: 1, bien: 2 };

function porUrgencia(hallazgos: Hallazgo[]): Hallazgo[] {
  return [...hallazgos].sort((a, b) => ORDEN[a.nivel] - ORDEN[b.nivel]);
}

/** Casa de 2010 o después -> techo Importante. Antes (o no sabe) -> Urgente. */
function nivelTecho(r: Respuestas): Nivel {
  return r.anio === "2010omas" ? "importante" : "urgente";
}

function compraMasDe3m3(r: Respuestas): boolean {
  return r.lena === "4a6" || r.lena === "mas6";
}

function usaLena(r: Respuestas): boolean {
  return r.lena === "1a3" || r.lena === "4a6" || r.lena === "mas6";
}

export function hallazgosInvierno(r: Respuestas): Hallazgo[] {
  const tercero: Hallazgo =
    r.muros === "madera"
      ? {
          id: "muros",
          icono: "muros",
          titulo: "Muros de madera sin abrigo",
          frase: "La madera delgada deja pasar el frío",
          nivel: "importante",
        }
      : {
          id: "humedad",
          icono: "humedad",
          titulo: "Humedad en dormitorio",
          frase: "Falta ventilación: aparece moho",
          nivel: "importante",
        };

  return porUrgencia([
    {
      id: "techo",
      icono: "techo",
      titulo: "Techo sin aislación",
      frase: "Por aquí se escapa la mayor parte del calor",
      nivel: nivelTecho(r),
    },
    {
      id: "ventanas",
      icono: "ventana",
      titulo: "Ventanas con rendijas",
      frase: "Entra aire frío y se empañan",
      nivel: compraMasDe3m3(r) ? "urgente" : "importante",
    },
    tercero,
    {
      id: "calefactor",
      icono: "calefactor",
      titulo: "Calefactor",
      frase: usaLena(r) || r.lena === "nose" || r.lena === null
        ? "Usa leña seca, bajo 25% de humedad"
        : "Va bien: límpialo y revísalo una vez al año",
      nivel: "bien",
    },
  ]);
}

export function hallazgosVerano(r: Respuestas): Hallazgo[] {
  const muros: Hallazgo =
    r.muros === "madera"
      ? {
          id: "muros",
          icono: "muros",
          titulo: "Muros livianos",
          frase: "Se calientan rápido: ayuda la sombra y ventilar de noche",
          nivel: "importante",
        }
      : {
          id: "muros",
          icono: "muros",
          titulo: "Muros de albañilería",
          frase: "Guardan el fresco de la noche",
          nivel: "bien",
        };

  return porUrgencia([
    {
      id: "techo",
      icono: "sol",
      titulo: "Techo recibe sol todo el día",
      frase: "El calor entra por arriba y se queda adentro",
      nivel: nivelTecho(r),
    },
    {
      id: "sombra",
      icono: "sombra",
      titulo: "Ventana poniente sin sombra",
      frase: "Suma alero, toldo o malla",
      nivel: "importante",
    },
    {
      id: "ventilacion",
      icono: "viento",
      titulo: "No hay ventilación cruzada",
      frase: "Abre de noche dos lados de la casa, en la dirección del viento",
      nivel: r.calor === "mucho" ? "urgente" : "importante",
    },
    muros,
  ]);
}

/** Gasto anual de calefacción: 1 m³ de leña = $50.000; si no, el valor por defecto. */
export function gastoAnual(r: Respuestas): number {
  if (r.lena === "1a3" || r.lena === "4a6" || r.lena === "mas6") {
    return M3_POR_TRAMO[r.lena] * PRECIO_M3_LENA;
  }
  return GASTO_ANUAL_POR_DEFECTO;
}

function subirAMil(monto: number): number {
  return Math.ceil(monto / 1000) * 1000;
}

export function calcularAhorro(r: Respuestas): Ahorro {
  const gastoHoy = gastoAnual(r);
  const ahorroExacto = Math.round((gastoHoy * AHORRO_CON_MEJORAS_PCT) / 100);
  return {
    gastoHoy,
    gastoConMejoras: subirAMil(gastoHoy - ahorroExacto),
    ahorroAnual: subirAMil(ahorroExacto),
    ahorroUF: ahorroExacto / VALOR_UF,
  };
}

export function mejorasUrgentes(r: Respuestas): Mejora[] {
  const gasto = gastoAnual(r);
  const ahorro = (pct: number) => Math.round((gasto * pct) / 100 / 1000) * 1000;
  return [
    {
      id: "techo",
      titulo: "Aislar el techo",
      detalle: "Una capa gruesa de aislación sobre el cielo de la casa.",
      costoUF: MEJORAS.techo.costoUF,
      ahorroAnual: ahorro(MEJORAS.techo.ahorroPct),
    },
    {
      id: "ventanas",
      titulo: "Sellar rendijas y cambiar ventanas",
      detalle: "Burletes, sellos y ventanas que cierran bien.",
      costoUF: MEJORAS.ventanas.costoUF,
      ahorroAnual: ahorro(MEJORAS.ventanas.ahorroPct),
    },
    {
      id: "ventilacion",
      titulo: "Ventilación cruzada, alero y extractores",
      detalle: "Aire que corre, sombra en las ventanas y menos humedad.",
      costoUF: MEJORAS.ventilacion.costoUF,
      ahorroAnual: ahorro(MEJORAS.ventilacion.ahorroPct),
    },
  ];
}

/**
 * Casa de 2009 o antes y de 140 m² o menos -> probable.
 * Si algo la deja fuera -> no. Si falta un dato ("No sé") -> lo revisamos.
 */
export function estadoSubsidio(r: Respuestas): EstadoSubsidio {
  if (r.anio === "2010omas" || r.metros === "mas140") return "no";
  const anioOk = r.anio === "antes1990" || r.anio === "1990a2009";
  const metrosOk = r.metros === "menos50" || r.metros === "50a80" || r.metros === "80a140";
  return anioOk && metrosOk ? "probable" : "revisar";
}

export function diagnosticar(r: Respuestas): Diagnostico {
  return {
    invierno: hallazgosInvierno(r),
    verano: hallazgosVerano(r),
    mejoras: mejorasUrgentes(r),
    ahorro: calcularAhorro(r),
    subsidio: estadoSubsidio(r),
  };
}
