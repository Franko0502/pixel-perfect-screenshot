import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { guardarContacto } from "@/lib/casa-tibia/guardar";
import type { Comuna } from "@/lib/casa-tibia/tipos";

import { Boton } from "./base";

export type Camino = "subsidio" | "directa";

const TITULOS: Record<Camino, string> = {
  subsidio: "Quiero postular al subsidio",
  directa: "Quiero una cotización",
};

const esquema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre").max(80, "El nombre es muy largo"),
  telefono: z
    .string()
    .transform((valor) => valor.replace(/\D/g, ""))
    .refine((digitos) => digitos.length >= 8 && digitos.length <= 15, "Escribe un número de WhatsApp válido"),
});

const ERROR_ENVIO = "No pudimos enviar tus datos. Intenta de nuevo.";

const campo =
  "mt-2 min-h-14 w-full rounded-2xl border-2 border-input bg-card px-4 text-lg font-bold placeholder:font-normal placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-4 focus:ring-ring/30";

interface Props {
  camino: Camino | null;
  diagnosticoId: string | null;
  comuna: Comuna | null;
  onCerrar: () => void;
}

export function FormularioContacto({ camino, diagnosticoId, comuna, onCerrar }: Props) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  function cerrar() {
    onCerrar();
    setEnviado(false);
    setError(null);
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando || !camino) return;
    const resultado = esquema.safeParse({ nombre, telefono });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? "Revisa los datos");
      return;
    }
    setError(null);
    setEnviando(true);
    try {
      // Solo se confirma al usuario si el contacto quedó guardado.
      const { ok } = await guardarContacto({ data: { ...resultado.data, camino, diagnosticoId, comuna } });
      if (ok) setEnviado(true);
      else setError(ERROR_ENVIO);
    } catch {
      setError(ERROR_ENVIO);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog open={camino !== null} onOpenChange={(abierto) => !abierto && cerrar()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-3xl border-2 border-border p-6 sm:rounded-3xl">
        {enviado ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-ok text-ok-foreground">
              <Check className="size-10" strokeWidth={3} aria-hidden="true" />
            </span>
            <DialogTitle className="mt-5 text-2xl leading-tight font-black">
              ¡Listo! Te escribimos por WhatsApp en menos de 48 horas
            </DialogTitle>
            <DialogDescription className="sr-only">Recibimos tus datos.</DialogDescription>
            <Boton className="mt-6" onClick={cerrar}>
              Volver a mi resultado
            </Boton>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate>
            <DialogHeader className="text-left">
              <DialogTitle className="pr-8 text-2xl leading-tight font-black">
                {camino ? TITULOS[camino] : ""}
              </DialogTitle>
              <DialogDescription className="text-lg text-muted-foreground">
                Déjanos tus datos y te escribimos.
              </DialogDescription>
            </DialogHeader>

            <label htmlFor="contacto-nombre" className="mt-5 block text-lg font-extrabold">
              Nombre
              <input
                id="contacto-nombre"
                type="text"
                autoComplete="name"
                maxLength={80}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className={campo}
              />
            </label>

            <label htmlFor="contacto-telefono" className="mt-4 block text-lg font-extrabold">
              Teléfono WhatsApp
              <input
                id="contacto-telefono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={20}
                placeholder="+56 9 1234 5678"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className={campo}
              />
            </label>

            {error ? (
              <p role="alert" className="mt-3 text-base font-extrabold text-urgent">
                {error}
              </p>
            ) : null}

            <Boton type="submit" className="mt-6" disabled={enviando}>
              {enviando ? "Enviando…" : "Enviar"}
            </Boton>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
