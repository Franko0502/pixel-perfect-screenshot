import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";

import { Encabezado } from "@/components/casa/base";
import { PantallaDireccion } from "@/components/casa/pantalla-direccion";
import { PantallaFoto } from "@/components/casa/pantalla-foto";
import { PantallaInicio } from "@/components/casa/pantalla-inicio";
import { PantallaPregunta } from "@/components/casa/pantalla-pregunta";
import { PantallaResultado } from "@/components/casa/pantalla-resultado";
import { PantallaRevisando } from "@/components/casa/pantalla-revisando";
import { PANTALLAS, useRevision, type Pantalla } from "@/hooks/use-revision";
import { FOTOS, PREGUNTAS } from "@/lib/casa-tibia/contenido";
import { textos } from "@/lib/casa-tibia/textos";

const TITULO = "Casa Tibia — Tu casa revisada en 10 minutos";
const DESCRIPCION =
  "Revisa tu casa de Linares, Talca o Curicó sin visitas: Semáforo Térmico de invierno y verano, las 3 mejoras más urgentes y si calificas al subsidio térmico.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESCRIPCION },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESCRIPCION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

/** Paso grande (1 a 5) y detalle de cada pantalla. */
function pasoDe(pantalla: Pantalla): { paso: number; detalle?: string } {
  switch (pantalla.tipo) {
    case "direccion":
      return { paso: 1, detalle: "Dirección" };
    case "foto":
      return { paso: 2, detalle: `Foto ${pantalla.indice + 1} de ${FOTOS.length}` };
    case "pregunta":
      return { paso: 3, detalle: `Pregunta ${pantalla.indice + 1} de ${PREGUNTAS.length}` };
    case "revisando":
      return { paso: 4, detalle: "Revisión" };
    case "resultado":
      return { paso: 5, detalle: "Resultado" };
    default:
      return { paso: 1 };
  }
}

function Index() {
  const r = useRevision();
  const { pantalla, posicion } = r;
  const t = useMemo(() => textos(r.acompanante), [r.acompanante]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [posicion]);

  const encabezado =
    pantalla.tipo === "inicio" ? null : (
      <Encabezado
        {...pasoDe(pantalla)}
        avance={posicion / (PANTALLAS.length - 1)}
        {...(pantalla.tipo === "revisando" ? {} : { onVolver: r.volver })}
      />
    );

  return (
    <>
      {encabezado}
      {pantalla.tipo === "inicio" ? (
        <PantallaInicio t={t} acompanante={r.acompanante} onAcompanante={r.setAcompanante} onEmpezar={r.seguir} />
      ) : null}
      {pantalla.tipo === "direccion" ? (
        <PantallaDireccion
          t={t}
          calle={r.calle}
          comuna={r.comuna}
          onCalle={r.setCalle}
          onComuna={r.setComuna}
          onSeguir={r.seguir}
        />
      ) : null}
      {pantalla.tipo === "foto" ? <PasoFoto indice={pantalla.indice} r={r} /> : null}
      {pantalla.tipo === "pregunta" ? <PasoPregunta indice={pantalla.indice} r={r} /> : null}
      {pantalla.tipo === "revisando" ? <PantallaRevisando titulo={t.revisando} onListo={r.seguir} /> : null}
      {pantalla.tipo === "resultado" ? (
        <PantallaResultado
          t={t}
          respuestas={r.respuestas}
          calle={r.calle}
          comuna={r.comuna}
          fotosTomadas={Object.values(r.fotos).filter(Boolean).length}
          acompanante={r.acompanante}
          onEmpezarDeNuevo={r.empezarDeNuevo}
        />
      ) : null}
    </>
  );
}

type Revision = ReturnType<typeof useRevision>;

function PasoFoto({ indice, r }: { indice: number; r: Revision }) {
  const foto = FOTOS[indice];
  if (!foto) return null;
  return (
    <PantallaFoto
      key={foto.id}
      foto={foto}
      url={r.fotos[foto.id]}
      onFoto={(url) => r.guardarFoto(foto.id, url)}
      onSeguir={r.seguir}
    />
  );
}

function PasoPregunta({ indice, r }: { indice: number; r: Revision }) {
  const pregunta = PREGUNTAS[indice];
  if (!pregunta) return null;
  return (
    <PantallaPregunta
      key={pregunta.id}
      pregunta={pregunta}
      valor={r.respuestas[pregunta.id]}
      onResponder={(valor) => r.responder(pregunta.id, valor)}
      onSeguir={r.seguir}
    />
  );
}
