import { useCallback, useMemo, useState } from "react";

import { FOTOS, PREGUNTAS } from "@/lib/casa-tibia/contenido";
import { RESPUESTAS_VACIAS, type Comuna, type FotoId, type Respuestas } from "@/lib/casa-tibia/tipos";

export type Pantalla =
  | { tipo: "inicio" }
  | { tipo: "direccion" }
  | { tipo: "foto"; indice: number }
  | { tipo: "pregunta"; indice: number }
  | { tipo: "revisando" }
  | { tipo: "resultado" };

/** Todas las pantallas, en orden. */
export const PANTALLAS: Pantalla[] = [
  { tipo: "inicio" },
  { tipo: "direccion" },
  ...FOTOS.map((_, indice): Pantalla => ({ tipo: "foto", indice })),
  ...PREGUNTAS.map((_, indice): Pantalla => ({ tipo: "pregunta", indice })),
  { tipo: "revisando" },
  { tipo: "resultado" },
];

const FOTOS_VACIAS: Record<FotoId, string | null> = {
  fachada: null,
  techo: null,
  ventana: null,
  muro: null,
  calefactor: null,
  pieza: null,
};

/**
 * Estado completo de una revisión. Vive en memoria mientras la app está abierta,
 * así nada se pierde al volver atrás. (Todavía sin base de datos ni cuentas.)
 */
export function useRevision() {
  const [posicion, setPosicion] = useState(0);
  const [acompanante, setAcompanante] = useState(false);
  const [calle, setCalle] = useState("");
  const [comuna, setComuna] = useState<Comuna | null>(null);
  const [fotos, setFotos] = useState(FOTOS_VACIAS);
  const [respuestas, setRespuestas] = useState<Respuestas>(RESPUESTAS_VACIAS);

  const pantalla = PANTALLAS[posicion] ?? { tipo: "inicio" };

  const seguir = useCallback(() => {
    setPosicion((p) => Math.min(p + 1, PANTALLAS.length - 1));
  }, []);

  const volver = useCallback(() => {
    setPosicion((p) => {
      const anterior = Math.max(p - 1, 0);
      // Desde el resultado se vuelve a la última pregunta, no a la animación.
      return PANTALLAS[anterior]?.tipo === "revisando" ? Math.max(anterior - 1, 0) : anterior;
    });
  }, []);

  const guardarFoto = useCallback((id: FotoId, url: string | null) => {
    setFotos((actuales) => {
      const previa = actuales[id];
      if (previa) URL.revokeObjectURL(previa);
      return { ...actuales, [id]: url };
    });
  }, []);

  const responder = useCallback((id: keyof Respuestas, valor: string) => {
    setRespuestas((actuales) => ({ ...actuales, [id]: valor }) as Respuestas);
  }, []);

  const empezarDeNuevo = useCallback(() => {
    setFotos((actuales) => {
      Object.values(actuales).forEach((url) => url && URL.revokeObjectURL(url));
      return FOTOS_VACIAS;
    });
    setRespuestas(RESPUESTAS_VACIAS);
    setCalle("");
    setComuna(null);
    setAcompanante(false);
    setPosicion(0);
  }, []);

  return useMemo(
    () => ({
      posicion,
      pantalla,
      acompanante,
      setAcompanante,
      calle,
      setCalle,
      comuna,
      setComuna,
      fotos,
      guardarFoto,
      respuestas,
      responder,
      seguir,
      volver,
      empezarDeNuevo,
    }),
    [posicion, pantalla, acompanante, calle, comuna, fotos, guardarFoto, respuestas, responder, seguir, volver, empezarDeNuevo],
  );
}
