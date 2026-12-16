/**
 * Guarda cada diagnóstico terminado y cada pedido de contacto en la base de datos
 * (Lovable Cloud). Corre en el servidor: el público solo puede insertar filas,
 * nunca leerlas.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { diagnosticar } from "./diagnostico";
import { COMUNAS, type Comuna } from "./tipos";

const respuestasEsquema = z.object({
  anio: z.enum(["antes1990", "1990a2009", "2010omas", "nose"]).nullable(),
  metros: z.enum(["menos50", "50a80", "80a140", "mas140", "nose"]).nullable(),
  muros: z.enum(["ladrillo", "madera", "concreto", "mixta", "nose"]).nullable(),
  lena: z.enum(["nada", "1a3", "4a6", "mas6", "nose"]).nullable(),
  calor: z.enum(["mucho", "aveces", "no"]).nullable(),
});

const diagnosticoEsquema = z.object({
  id: z.uuid(),
  comuna: z.enum(COMUNAS as [Comuna, ...Comuna[]]).nullable(),
  calle: z.string().trim().max(200),
  respuestas: respuestasEsquema,
  fotosTomadas: z.number().int().min(0).max(6),
  acompanante: z.boolean(),
});

const contactoEsquema = z.object({
  diagnosticoId: z.uuid().nullable(),
  nombre: z.string().trim().min(2).max(80),
  telefono: z.string().regex(/^[0-9]{8,15}$/),
  camino: z.enum(["subsidio", "directa"]),
  comuna: z.enum(COMUNAS as [Comuna, ...Comuna[]]).nullable(),
});

function conexion(): { url: string; clave: string } {
  const env: Record<string, string | undefined> = typeof process === "undefined" ? {} : process.env;
  const url = env["SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"];
  const clave =
    env["SUPABASE_PUBLISHABLE_KEY"] ??
    env["SUPABASE_ANON_KEY"] ??
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
    import.meta.env["VITE_SUPABASE_ANON_KEY"];
  if (!url || !clave) throw new Error("Falta la conexión a la base de datos");
  return { url: String(url).replace(/\/$/, ""), clave: String(clave) };
}

/** Inserta una fila con el rol público. Devuelve el código de error de Postgres, si hubo. */
async function insertar(tabla: string, fila: Record<string, unknown>): Promise<string | null> {
  const { url, clave } = conexion();
  const headers: Record<string, string> = {
    apikey: clave,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  if (clave.startsWith("eyJ")) headers["Authorization"] = `Bearer ${clave}`;
  const respuesta = await fetch(`${url}/rest/v1/${tabla}`, {
    method: "POST",
    headers,
    body: JSON.stringify(fila),
  });
  if (respuesta.ok) return null;
  const cuerpo = (await respuesta.json().catch(() => ({}))) as { code?: string; message?: string };
  console.error(`No se pudo guardar en ${tabla}`, respuesta.status, cuerpo.code, cuerpo.message);
  return cuerpo.code ?? String(respuesta.status);
}

export const guardarDiagnostico = createServerFn({ method: "POST" })
  .validator(diagnosticoEsquema)
  .handler(async ({ data }) => {
    const error = await insertar("diagnosticos", {
      id: data.id,
      comuna: data.comuna,
      calle: data.calle || null,
      respuestas: data.respuestas,
      resultado: diagnosticar(data.respuestas),
      fotos_tomadas: data.fotosTomadas,
      acompanante: data.acompanante,
    });
    // 23505: el mismo diagnóstico ya estaba guardado.
    return { ok: error === null || error === "23505" };
  });

export const guardarContacto = createServerFn({ method: "POST" })
  .validator(contactoEsquema)
  .handler(async ({ data }) => {
    const fila = {
      diagnostico_id: data.diagnosticoId,
      nombre: data.nombre,
      telefono: data.telefono,
      camino: data.camino,
      comuna: data.comuna,
    };
    let error = await insertar("contactos", fila);
    // 23503: el diagnóstico no alcanzó a guardarse; el contacto se guarda igual, sin él.
    if (error === "23503") error = await insertar("contactos", { ...fila, diagnostico_id: null });
    return { ok: error === null };
  });
