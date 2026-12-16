import { describe, expect, it } from "vitest";

import {
  calcularAhorro,
  estadoSubsidio,
  hallazgosInvierno,
  hallazgosVerano,
} from "@/lib/casa-tibia/diagnostico";
import { pesos, uf, ufConPesos } from "@/lib/casa-tibia/formato";
import { RESPUESTAS_VACIAS, type Hallazgo, type Respuestas } from "@/lib/casa-tibia/tipos";

const con = (r: Partial<Respuestas>): Respuestas => ({ ...RESPUESTAS_VACIAS, ...r });
const nivel = (lista: Hallazgo[], id: string) => lista.find((h) => h.id === id)?.nivel;

describe("Semáforo térmico", () => {
  it("casa antes de 2010: techo Urgente", () => {
    expect(nivel(hallazgosInvierno(con({ anio: "1990a2009" })), "techo")).toBe("urgente");
    expect(nivel(hallazgosVerano(con({ anio: "antes1990" })), "techo")).toBe("urgente");
  });

  it("casa de 2010 o después: techo Importante", () => {
    expect(nivel(hallazgosInvierno(con({ anio: "2010omas" })), "techo")).toBe("importante");
  });

  it("más de 3 m³ de leña: ventanas Urgente", () => {
    expect(nivel(hallazgosInvierno(con({ lena: "4a6" })), "ventanas")).toBe("urgente");
    expect(nivel(hallazgosInvierno(con({ lena: "1a3" })), "ventanas")).toBe("importante");
  });

  it("pasan mucho calor: ventilación cruzada Urgente", () => {
    expect(nivel(hallazgosVerano(con({ calor: "mucho" })), "ventilacion")).toBe("urgente");
    expect(nivel(hallazgosVerano(con({ calor: "aveces" })), "ventilacion")).toBe("importante");
  });

  it("muro de madera: muros Importante en invierno", () => {
    expect(nivel(hallazgosInvierno(con({ muros: "madera" })), "muros")).toBe("importante");
    expect(nivel(hallazgosInvierno(con({ muros: "ladrillo" })), "muros")).toBeUndefined();
  });

  it("siempre muestra 4 tarjetas por estación", () => {
    expect(hallazgosInvierno(con({ muros: "madera" }))).toHaveLength(4);
    expect(hallazgosVerano(con({}))).toHaveLength(4);
  });
});

describe("Montos", () => {
  it("muestra UF con pesos: 1 UF = $41.550", () => {
    expect(ufConPesos(60)).toBe("60 UF ($2.493.000)");
  });

  it("sin dato de leña: $581.000 al año y 40% de ahorro", () => {
    const a = calcularAhorro(con({ lena: "nose" }));
    expect(pesos(a.gastoHoy)).toBe("$581.000");
    expect(pesos(a.gastoConMejoras)).toBe("$349.000");
    expect(pesos(a.ahorroAnual)).toBe("$233.000");
    expect(uf(a.ahorroUF)).toBe("5,6 UF");
  });

  it("quien no usa leña también parte de $581.000", () => {
    expect(calcularAhorro(con({ lena: "nada" })).gastoHoy).toBe(581_000);
  });

  it("con leña: 1 m³ = $50.000", () => {
    const a = calcularAhorro(con({ lena: "4a6" }));
    expect(a.gastoHoy).toBe(250_000);
    expect(a.ahorroAnual).toBe(100_000);
    expect(a.gastoConMejoras).toBe(150_000);
  });
});

describe("Subsidio DS 27", () => {
  it("2009 o antes y hasta 140 m²: probable", () => {
    expect(estadoSubsidio(con({ anio: "1990a2009", metros: "80a140" }))).toBe("probable");
  });

  it("casa nueva o de más de 140 m²: no califica", () => {
    expect(estadoSubsidio(con({ anio: "2010omas", metros: "50a80" }))).toBe("no");
    expect(estadoSubsidio(con({ anio: "antes1990", metros: "mas140" }))).toBe("no");
  });

  it("respondió No sé: lo revisamos", () => {
    expect(estadoSubsidio(con({ anio: "nose", metros: "50a80" }))).toBe("revisar");
    expect(estadoSubsidio(con({ anio: "antes1990", metros: "nose" }))).toBe("revisar");
  });
});
