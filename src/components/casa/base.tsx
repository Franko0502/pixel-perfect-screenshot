import { cva, type VariantProps } from "class-variance-authority";
import { ArrowLeft } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { NOMBRES_PASOS } from "@/lib/casa-tibia/contenido";
import { cn } from "@/lib/utils";

/** Botón grande: mínimo 56 px de alto y letra de 20 px. */
export const estiloBoton = cva(
  "inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-2xl px-5 py-3 text-center text-lg leading-tight font-extrabold transition active:scale-[0.98] focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-45",
  {
    variants: {
      variante: {
        primario: "bg-primary text-primary-foreground shadow-warm hover:bg-primary-strong",
        verano: "bg-summer text-summer-foreground hover:bg-summer-strong",
        contorno: "border-2 border-input bg-card text-foreground hover:border-primary hover:bg-primary/5",
        suave: "bg-transparent font-bold text-foreground underline decoration-2 underline-offset-4 hover:text-primary-strong",
        whatsapp: "bg-ok text-ok-foreground hover:brightness-95",
      },
    },
    defaultVariants: { variante: "primario" },
  },
);

type BotonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof estiloBoton>;

export function Boton({ className, variante, type = "button", ...props }: BotonProps) {
  return <button type={type} className={cn(estiloBoton({ variante }), className)} {...props} />;
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-lg font-black text-foreground", className)}>
      <svg viewBox="0 0 64 64" className="size-9 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="16" className="fill-primary" />
        <path d="M32 13 12 30.5h6V50h28V30.5h6L32 13Z" className="fill-background" />
        <path
          d="M32 44c-5-3.6-8-6.6-8-10.2a4.4 4.4 0 0 1 8-2.5 4.4 4.4 0 0 1 8 2.5c0 3.6-3 6.6-8 10.2Z"
          className="fill-primary"
        />
      </svg>
      Casa Tibia
    </span>
  );
}

interface EncabezadoProps {
  /** Paso grande, de 1 a 5. */
  paso: number;
  /** Detalle dentro del paso, por ejemplo "Foto 2 de 6". */
  detalle?: string;
  /** Avance total, de 0 a 1. */
  avance: number;
  onVolver?: () => void;
}

export function Encabezado({ paso, detalle, avance, onVolver }: EncabezadoProps) {
  const total = NOMBRES_PASOS.length;
  const porcentaje = Math.round(avance * 100);
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/95 px-4 pb-3 pt-3 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-2xl">
        <div className="flex min-h-12 items-center gap-3">
          {onVolver ? (
            <button
              type="button"
              onClick={onVolver}
              className="-ml-2 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-3 text-base font-extrabold text-foreground hover:bg-primary/10 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              <ArrowLeft className="size-6" aria-hidden="true" />
              Volver
            </button>
          ) : null}
          <p className="ml-auto text-right text-base font-extrabold">
            Paso {paso} de {total}
            {detalle ? <span className="block text-sm font-bold text-muted-foreground">{detalle}</span> : null}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Avance de la revisión"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={porcentaje}
          className="mt-2 h-3 overflow-hidden rounded-full bg-primary/15"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${Math.max(porcentaje, 4)}%` }}
          />
        </div>
      </div>
    </header>
  );
}

export function Contenido({ children, ancho = "angosto" }: { children: ReactNode; ancho?: "angosto" | "amplio" }) {
  return (
    <main
      className={cn(
        "animate-entrar mx-auto flex w-full flex-1 flex-col px-4 pb-4 pt-6",
        ancho === "angosto" ? "max-w-md" : "max-w-2xl",
      )}
    >
      {children}
    </main>
  );
}

export function Titulo({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 className={cn("text-3xl leading-tight font-black text-balance", className)}>{children}</h1>;
}
