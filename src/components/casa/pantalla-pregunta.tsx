import { Check } from "lucide-react";

import type { Pregunta } from "@/lib/casa-tibia/contenido";
import { cn } from "@/lib/utils";

import { Boton, Contenido, Titulo, estiloBoton } from "./base";

interface Props {
  pregunta: Pregunta;
  valor: string | null;
  onResponder: (valor: string) => void;
  onSeguir: () => void;
}

export function PantallaPregunta({ pregunta, valor, onResponder, onSeguir }: Props) {
  return (
    <Contenido>
      <Titulo>{pregunta.titulo}</Titulo>
      <div className="mt-6 flex flex-col gap-3">
        {pregunta.opciones.map((opcion) => {
          const elegida = valor === opcion.valor;
          return (
            <button
              key={opcion.valor}
              type="button"
              aria-pressed={elegida}
              onClick={() => {
                onResponder(opcion.valor);
                onSeguir();
              }}
              className={cn(
                estiloBoton({ variante: "contorno" }),
                "min-h-16 justify-between text-left aria-pressed:border-primary aria-pressed:bg-primary/15",
                opcion.valor === "nose" && "border-dashed",
              )}
            >
              <span>{opcion.etiqueta}</span>
              {elegida ? <Check className="size-6 shrink-0 text-primary-strong" strokeWidth={3} aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
      {valor ? (
        <Boton className="mt-6" onClick={onSeguir}>
          Seguir
        </Boton>
      ) : null}
    </Contenido>
  );
}
