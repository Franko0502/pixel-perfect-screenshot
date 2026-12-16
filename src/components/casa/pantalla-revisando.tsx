import { useEffect, useState } from "react";

import { DURACION_REVISION_MS } from "@/lib/casa-tibia/config";
import { MENSAJES_REVISION } from "@/lib/casa-tibia/contenido";

import { Contenido, Titulo } from "./base";

export function PantallaRevisando({ titulo, onListo }: { titulo: string; onListo: () => void }) {
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    const cadaMensaje = DURACION_REVISION_MS / MENSAJES_REVISION.length;
    const cambio = setInterval(
      () => setIndice((i) => Math.min(i + 1, MENSAJES_REVISION.length - 1)),
      cadaMensaje,
    );
    const fin = setTimeout(onListo, DURACION_REVISION_MS);
    return () => {
      clearInterval(cambio);
      clearTimeout(fin);
    };
  }, [onListo]);

  return (
    <Contenido>
      <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
        <svg viewBox="0 0 64 64" className="animate-latido size-32" aria-hidden="true">
          <rect width="64" height="64" rx="16" className="fill-primary" />
          <path d="M32 13 12 30.5h6V50h28V30.5h6L32 13Z" className="fill-background" />
          <path
            d="M32 44c-5-3.6-8-6.6-8-10.2a4.4 4.4 0 0 1 8-2.5 4.4 4.4 0 0 1 8 2.5c0 3.6-3 6.6-8 10.2Z"
            className="fill-primary"
          />
        </svg>
        <Titulo className="mt-8">{titulo}</Titulo>
        <p role="status" aria-live="polite" className="mt-4 min-h-14 text-xl font-bold text-primary-strong">
          {MENSAJES_REVISION[indice]}
        </p>
        <div className="mt-4 flex gap-2" aria-hidden="true">
          {MENSAJES_REVISION.map((mensaje, i) => (
            <span
              key={mensaje}
              className={`h-3 rounded-full transition-all duration-300 ${i <= indice ? "w-10 bg-primary" : "w-3 bg-primary/25"}`}
            />
          ))}
        </div>
      </div>
    </Contenido>
  );
}
