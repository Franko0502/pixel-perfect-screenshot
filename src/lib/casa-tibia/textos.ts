import { SUBSIDIO, VALOR_UF } from "./config";
import { pesos, uf } from "./formato";
import type { Ahorro, EstadoSubsidio } from "./tipos";

const MILLONES_SUBSIDIO = Math.round((SUBSIDIO.montoMaximoUF * VALOR_UF) / 1_000_000);

/**
 * Textos que cambian entre "mi casa" y el modo acompañante
 * (un hijo o una hija que revisa la casa de su papá o mamá).
 */
export function textos(acompanante: boolean) {
  const casa = acompanante ? "la casa de tu papá o mamá" : "tu casa";
  const Casa = acompanante ? "La casa de tu papá o mamá" : "Tu casa";

  return {
    casa,
    Casa,
    tituloInicio: `${Casa} revisada en 10 minutos`,
    botonInicio: acompanante ? "Revisar su casa" : "Revisar mi casa",
    direccionTitulo: `¿Dónde queda ${casa}?`,
    direccionAyuda: acompanante
      ? "Con la dirección de tu papá o mamá revisamos solos el sol, el viento y el clima de su barrio"
      : "Con tu dirección revisamos solos el sol, el viento y el clima de tu barrio",
    revisando: `Revisando ${casa}`,
    resultadoTitulo: `El Semáforo Térmico de ${casa}`,
    ahorro(a: Ahorro) {
      const [gastar, ahorrar] = acompanante ? ["gastan", "Ahorran"] : ["gastas", "Ahorras"];
      return {
        hoy: `Hoy ${gastar} cerca de ${pesos(a.gastoHoy)} al año.`,
        conMejoras: `Con las mejoras, unos ${pesos(a.gastoConMejoras)}.`,
        ahorro: `${ahorrar} ${pesos(a.ahorroAnual)} al año (${uf(a.ahorroUF)})`,
      };
    },
    subsidio(estado: EstadoSubsidio) {
      if (estado === "probable") {
        return `Es probable que ${acompanante ? "califiquen" : "califiques"} al subsidio térmico ${SUBSIDIO.nombre} (hasta ${uf(SUBSIDIO.montoMaximoUF)}, unos $${MILLONES_SUBSIDIO} millones)`;
      }
      if (estado === "no") {
        return `${Casa} probablemente no califica al subsidio, pero igual ${acompanante ? "pueden" : "puedes"} mejorarla`;
      }
      return "Lo revisamos contigo";
    },
  };
}

export type Textos = ReturnType<typeof textos>;
