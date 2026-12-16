import { ArrowRight, Flame, Sun, Users } from "lucide-react";

import type { Textos } from "@/lib/casa-tibia/textos";

import { Boton, Contenido, Logo } from "./base";

interface Props {
  t: Textos;
  acompanante: boolean;
  onAcompanante: (valor: boolean) => void;
  onEmpezar: () => void;
}

export function PantallaInicio({ t, acompanante, onAcompanante, onEmpezar }: Props) {
  return (
    <Contenido>
      <Logo />

      <div className="relative mt-8 flex h-44 items-end justify-center overflow-hidden rounded-3xl bg-linear-to-b from-summer/25 via-primary/15 to-primary/30">
        <Sun className="absolute right-6 top-5 size-14 text-important" strokeWidth={2.5} aria-hidden="true" />
        <svg viewBox="0 0 200 130" className="h-36 w-auto" aria-hidden="true">
          <path d="M100 12 22 70h18v56h120V70h18L100 12Z" className="fill-card" />
          <path d="M100 12 22 70h18L100 30l60 40h18L100 12Z" className="fill-primary" />
          <rect x="58" y="82" width="26" height="26" rx="4" className="fill-summer/50" />
          <rect x="112" y="78" width="30" height="48" rx="4" className="fill-primary-strong" />
        </svg>
        <Flame className="absolute bottom-5 left-7 size-10 text-primary-strong" strokeWidth={2.5} aria-hidden="true" />
      </div>

      <h1 className="mt-8 text-4xl leading-[1.1] font-black text-balance">{t.tituloInicio}</h1>
      <p className="mt-4 text-xl leading-snug text-muted-foreground">
        Fresca en verano, tibia en invierno, con menos leña y menos gasto
      </p>

      <Boton className="mt-8 min-h-16 text-xl" onClick={onEmpezar}>
        {t.botonInicio}
        <ArrowRight className="size-6" aria-hidden="true" />
      </Boton>

      <button
        type="button"
        aria-pressed={acompanante}
        onClick={() => onAcompanante(!acompanante)}
        className="mt-4 flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-input bg-card px-4 py-3 text-left text-base font-bold hover:border-primary focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40 aria-pressed:border-solid aria-pressed:border-primary aria-pressed:bg-primary/10"
      >
        <Users className="size-7 shrink-0 text-primary-strong" aria-hidden="true" />
        <span>
          {acompanante
            ? "Modo acompañante activado. Toca aquí si es tu propia casa"
            : "Lo hago por mi papá o mi mamá (modo acompañante)"}
        </span>
      </button>

      <p className="mt-8 text-center text-base font-bold text-muted-foreground">
        Gratis · Sin visitas · Linares, Talca y Curicó
      </p>
    </Contenido>
  );
}
