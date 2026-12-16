import { ExternalLink, MapPin } from "lucide-react";
import { useEffect, useState } from "react";

import type { Textos } from "@/lib/casa-tibia/textos";
import { COMUNAS, type Comuna } from "@/lib/casa-tibia/tipos";
import { cn } from "@/lib/utils";

import { Boton, Contenido, Titulo, estiloBoton } from "./base";

interface Props {
  t: Textos;
  calle: string;
  comuna: Comuna | null;
  onCalle: (valor: string) => void;
  onComuna: (valor: Comuna) => void;
  onSeguir: () => void;
}

function consultaMapa(calle: string, comuna: Comuna | null): string {
  const partes = [calle.trim(), comuna && comuna !== "Otra" ? comuna : "", "Región del Maule", "Chile"];
  return partes.filter(Boolean).join(", ");
}

export function PantallaDireccion({ t, calle, comuna, onCalle, onComuna, onSeguir }: Props) {
  const consulta = consultaMapa(calle, comuna);
  // El mapa espera a que la persona deje de escribir para no recargarse en cada letra.
  const [consultaMostrada, setConsultaMostrada] = useState(consulta);
  useEffect(() => {
    const espera = setTimeout(() => setConsultaMostrada(consulta), 700);
    return () => clearTimeout(espera);
  }, [consulta]);

  const tieneCalle = calle.trim().length > 0;
  const listo = tieneCalle && comuna !== null;
  const q = encodeURIComponent(consultaMostrada);

  return (
    <Contenido>
      <Titulo>{t.direccionTitulo}</Titulo>
      <p className="mt-3 text-lg text-muted-foreground">{t.direccionAyuda}</p>

      <label htmlFor="calle" className="mt-6 block text-lg font-extrabold">
        Calle y número
      </label>
      <div className="relative mt-2">
        <MapPin className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-primary-strong" aria-hidden="true" />
        <input
          id="calle"
          type="text"
          inputMode="text"
          autoComplete="street-address"
          maxLength={120}
          value={calle}
          onChange={(e) => onCalle(e.target.value)}
          placeholder="Ej: Av. Brasil 512"
          className="min-h-14 w-full rounded-2xl border-2 border-input bg-card pl-13 pr-4 text-lg font-bold placeholder:font-normal placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-4 focus:ring-ring/30"
        />
      </div>

      <fieldset className="mt-6">
        <legend className="text-lg font-extrabold">Comuna</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {COMUNAS.map((opcion) => (
            <button
              key={opcion}
              type="button"
              aria-pressed={comuna === opcion}
              onClick={() => onComuna(opcion)}
              className={cn(
                estiloBoton({ variante: "contorno" }),
                "aria-pressed:border-primary aria-pressed:bg-primary/15",
              )}
            >
              {opcion}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 overflow-hidden rounded-3xl border-2 border-border bg-card shadow-card">
        <iframe
          title="Mapa de la dirección"
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-64 w-full border-0"
        />
      </div>
      {tieneCalle ? (
        <a
          href={`https://www.google.com/maps?q=${q}&layer=c`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-12 items-center gap-2 self-start rounded-xl text-lg font-extrabold text-summer-strong underline decoration-2 underline-offset-4"
        >
          Ver en Street View
          <ExternalLink className="size-5" aria-hidden="true" />
        </a>
      ) : null}

      <Boton className="mt-6" disabled={!listo} onClick={onSeguir}>
        Seguir
      </Boton>
      {!listo ? (
        <Boton variante="suave" className="mt-2" onClick={onSeguir}>
          No sé la dirección exacta, seguir
        </Boton>
      ) : null}
    </Contenido>
  );
}
