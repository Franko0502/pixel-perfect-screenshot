import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { guardarContacto, guardarDiagnostico } from "@/lib/casa-tibia/guardar";

const URL_BASE = "https://ejemplo.supabase.co";
const CLAVE = "sb_publishable_prueba";

const respuestas = {
  anio: "antes1990",
  metros: "50a80",
  muros: "ladrillo",
  lena: "4a6",
  calor: "mucho",
} as const;

function respuesta(status: number, cuerpo: unknown = {}): Response {
  return new Response(status === 201 ? null : JSON.stringify(cuerpo), { status });
}

describe("guardar en Supabase", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_SUPABASE_URL", URL_BASE);
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", CLAVE);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("guarda el diagnóstico con la clave pública y el resultado calculado", async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respuesta(201));
    vi.stubGlobal("fetch", fetchFalso);

    const r = await guardarDiagnostico({
      id: "00000000-0000-4000-8000-000000000001",
      comuna: "Linares",
      calle: "Calle 1",
      respuestas,
      fotosTomadas: 6,
      acompanante: false,
    });

    expect(r.ok).toBe(true);
    const [url, init] = fetchFalso.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${URL_BASE}/rest/v1/diagnosticos`);
    const headers = init.headers as Record<string, string>;
    expect(headers["apikey"]).toBe(CLAVE);
    expect(headers["Authorization"]).toBeUndefined();
    const fila = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(fila["fotos_tomadas"]).toBe(6);
    expect(fila["resultado"]).toBeTruthy();
    expect(fila).not.toHaveProperty("es_prueba");
  });

  it("si el diagnóstico ya estaba guardado, cuenta como guardado", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(409, { code: "23505" })));
    const r = await guardarDiagnostico({
      id: "00000000-0000-4000-8000-000000000001",
      comuna: null,
      calle: "",
      respuestas,
      fotosTomadas: 0,
      acompanante: true,
    });
    expect(r.ok).toBe(true);
  });

  it("guarda el contacto sin diagnóstico si el diagnóstico no alcanzó a guardarse", async () => {
    const fetchFalso = vi
      .fn()
      .mockResolvedValueOnce(respuesta(409, { code: "23503" }))
      .mockResolvedValueOnce(respuesta(201));
    vi.stubGlobal("fetch", fetchFalso);

    const r = await guardarContacto({
      diagnosticoId: "00000000-0000-4000-8000-000000000001",
      nombre: "Ana",
      telefono: "912345678",
      camino: "subsidio",
      comuna: "Talca",
    });

    expect(r.ok).toBe(true);
    expect(fetchFalso).toHaveBeenCalledTimes(2);
    const segunda = JSON.parse(String((fetchFalso.mock.calls[1] as [string, RequestInit])[1].body));
    expect(segunda.diagnostico_id).toBeNull();
  });

  it("avisa cuando no se pudo guardar el contacto", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(500, { code: "XX000" })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await guardarContacto({
      diagnosticoId: null,
      nombre: "Ana",
      telefono: "912345678",
      camino: "directa",
      comuna: null,
    });
    expect(r.ok).toBe(false);
  });
});
