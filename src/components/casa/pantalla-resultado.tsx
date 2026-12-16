import {
  AppWindow,
  BadgeCheck,
  BrickWall,
  CircleHelp,
  Droplets,
  FileText,
  Flame,
  Hammer,
  Heater,
  House,
  MessageCircle,
  PiggyBank,
  RotateCcw,
  Sun,
  Umbrella,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { PAQUETES, SUBSIDIO } from "@/lib/casa-tibia/config";
import { diagnosticar } from "@/lib/casa-tibia/diagnostico";
import { pesos, uf, ufConPesos } from "@/lib/casa-tibia/formato";
import { guardarDiagnostico } from "@/lib/casa-tibia/guardar";
import type { Textos } from "@/lib/casa-tibia/textos";
import type { Comuna, Diagnostico, Hallazgo, IconoHallazgo, Nivel, Respuestas } from "@/lib/casa-tibia/tipos";
import { cn } from "@/lib/utils";

import { Boton, Contenido, Titulo, estiloBoton } from "./base";
import { FormularioContacto, type Camino } from "./formulario-contacto";

type Estacion = "invierno" | "verano";

const NIVELES: Record<Nivel, { etiqueta: string; punto: string; pastilla: string; borde: string }> = {
  urgente: {
    etiqueta: "Urgente",
    punto: "bg-urgent",
    pastilla: "bg-urgent text-primary-foreground",
    borde: "border-l-urgent",
  },
  importante: {
    etiqueta: "Importante",
    punto: "bg-important",
    pastilla: "bg-important text-foreground",
    borde: "border-l-important",
  },
  bien: {
    etiqueta: "Bien",
    punto: "bg-ok",
    pastilla: "bg-ok/20 text-foreground",
    borde: "border-l-ok",
  },
};

const ICONOS: Record<IconoHallazgo, LucideIcon> = {
  techo: House,
  ventana: AppWindow,
  humedad: Droplets,
  calefactor: Heater,
  muros: BrickWall,
  sol: Sun,
  sombra: Umbrella,
  viento: Wind,
};

function TarjetaSemaforo({ hallazgo }: { hallazgo: Hallazgo }) {
  const nivel = NIVELES[hallazgo.nivel];
  const Icono = ICONOS[hallazgo.icono];
  return (
    <li
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-2xl border-2 border-l-8 border-border bg-card p-4 shadow-card",
        nivel.borde,
      )}
    >
      <span className={cn("mt-1 size-6 shrink-0 rounded-full ring-4 ring-background", nivel.punto)} aria-hidden="true" />
      <div className="min-w-0">
        <h3 className="flex items-start gap-2 text-xl leading-tight font-black">
          <span className="min-w-0 flex-1">{hallazgo.titulo}</span>
          <Icono className="size-7 shrink-0 text-muted-foreground" aria-hidden="true" />
        </h3>
        <p className="mt-1 text-lg leading-snug text-muted-foreground">{hallazgo.frase}</p>
        <span className={cn("mt-3 inline-flex rounded-full px-4 py-1 text-base font-black", nivel.pastilla)}>
          {nivel.etiqueta}
        </span>
      </div>
    </li>
  );
}

function Seccion({ titulo, icono: Icono, children }: { titulo: string; icono: LucideIcon; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-3 text-2xl leading-tight font-black">
        <Icono className="size-8 shrink-0 text-primary-strong" aria-hidden="true" />
        {titulo}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const ETIQUETA_NIVEL = (h: Hallazgo) => `• ${h.titulo} (${NIVELES[h.nivel].etiqueta})`;

function resumenWhatsApp(d: Diagnostico, t: Textos): string {
  const ahorro = t.ahorro(d.ahorro);
  return [
    `Revisé ${t.casa} con Casa Tibia 🏠`,
    "",
    "❄️ Invierno:",
    ...d.invierno.map(ETIQUETA_NIVEL),
    "",
    "☀️ Verano:",
    ...d.verano.map(ETIQUETA_NIVEL),
    "",
    "Las 3 mejoras más urgentes:",
    ...d.mejoras.map((m, i) => `${i + 1}) ${m.titulo}: aprox. ${ufConPesos(m.costoUF)}`),
    "",
    `💰 ${ahorro.hoy} ${ahorro.conMejoras} ${ahorro.ahorro}.`,
    `Subsidio: ${t.subsidio(d.subsidio)}.`,
  ].join("\n");
}

interface Props {
  t: Textos;
  respuestas: Respuestas;
  calle: string;
  comuna: Comuna | null;
  fotosTomadas: number;
  acompanante: boolean;
  onEmpezarDeNuevo: () => void;
}

export function PantallaResultado({ t, respuestas, calle, comuna, fotosTomadas, acompanante, onEmpezarDeNuevo }: Props) {
  // Único punto donde se pide el diagnóstico: aquí se conectará la IA real.
  const diagnostico = useMemo(() => diagnosticar(respuestas), [respuestas]);
  const [diagnosticoId, setDiagnosticoId] = useState<string | null>(null);
  const guardado = useRef(false);

  // Cada diagnóstico terminado se guarda una vez. Si falla, la pantalla sigue igual.
  useEffect(() => {
    if (guardado.current) return;
    guardado.current = true;
    const id = crypto.randomUUID();
    setDiagnosticoId(id);
    guardarDiagnostico({ id, comuna, calle, respuestas, fotosTomadas, acompanante }).catch(() => {});
  }, [comuna, calle, respuestas, fotosTomadas, acompanante]);
  const [estacion, setEstacion] = useState<Estacion>("invierno");
  const [camino, setCamino] = useState<Camino | null>(null);
  const [origen, setOrigen] = useState("");
  useEffect(() => setOrigen(new URL(import.meta.env.BASE_URL, window.location.origin).href), []);

  const hallazgos = diagnostico[estacion];
  const ahorro = t.ahorro(diagnostico.ahorro);
  const textoCompartir = [resumenWhatsApp(diagnostico, t), origen].filter(Boolean).join("\n\n");

  const pestana = (id: Estacion, etiqueta: string, Icono: LucideIcon, activa: string) => (
    <button
      type="button"
      role="tab"
      id={`pestana-${id}`}
      aria-selected={estacion === id}
      aria-controls="panel-semaforo"
      onClick={() => setEstacion(id)}
      className={cn(
        "inline-flex min-h-16 cursor-pointer items-center justify-center gap-2 rounded-2xl text-xl font-black transition focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
        estacion === id ? activa : "text-muted-foreground hover:bg-background",
      )}
    >
      <Icono className="size-7" aria-hidden="true" />
      {etiqueta}
    </button>
  );

  return (
    <Contenido ancho="amplio">
      <p className="text-base font-extrabold tracking-wide text-primary-strong uppercase">Tu resultado</p>
      <Titulo className="mt-1">{t.resultadoTitulo}</Titulo>

      <div role="tablist" aria-label="Estación del año" className="mt-6 grid grid-cols-2 gap-2 rounded-3xl border-2 border-border bg-card p-2">
        {pestana("invierno", "Invierno", Flame, "bg-primary text-primary-foreground shadow-warm")}
        {pestana("verano", "Verano", Sun, "bg-summer text-summer-foreground")}
      </div>

      <div
        id="panel-semaforo"
        role="tabpanel"
        aria-labelledby={`pestana-${estacion}`}
        className={cn(
          "mt-4 rounded-3xl p-3 sm:p-4",
          estacion === "invierno" ? "bg-primary/10" : "bg-summer/10",
        )}
      >
        <ul key={estacion} className="animate-entrar grid gap-3 sm:grid-cols-2">
          {hallazgos.map((hallazgo) => (
            <TarjetaSemaforo key={hallazgo.id} hallazgo={hallazgo} />
          ))}
        </ul>
      </div>

      <Seccion titulo="Tus 3 mejoras más urgentes" icono={Hammer}>
        <ol className="grid gap-3">
          {diagnostico.mejoras.map((mejora, i) => (
            <li key={mejora.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border-2 border-border bg-card p-4 shadow-card">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-black text-primary-foreground">
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-xl leading-tight font-black">{mejora.titulo}</h3>
                <p className="mt-1 text-lg leading-snug text-muted-foreground">{mejora.detalle}</p>
                <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-xl bg-secondary px-3 py-2">
                    <dt className="text-base font-bold text-muted-foreground">Costo aprox.</dt>
                    <dd className="text-lg font-black">{ufConPesos(mejora.costoUF)}</dd>
                  </div>
                  <div className="rounded-xl bg-ok/15 px-3 py-2">
                    <dt className="text-base font-bold text-muted-foreground">Ahorro al año</dt>
                    <dd className="text-lg font-black">cerca de {pesos(mejora.ahorroAnual)}</dd>
                  </div>
                </dl>
              </div>
            </li>
          ))}
        </ol>
      </Seccion>

      <Seccion titulo="Tu ahorro estimado" icono={PiggyBank}>
        <div className="rounded-3xl bg-ok p-5 text-ok-foreground shadow-card">
          <p className="text-lg leading-snug font-bold">
            {ahorro.hoy} {ahorro.conMejoras}
          </p>
          <p className="mt-2 text-3xl leading-tight font-black">{ahorro.ahorro}</p>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Estimación referencial, se confirma en la visita técnica
        </p>
      </Seccion>

      <Seccion titulo="¿Califico al subsidio?" icono={diagnostico.subsidio === "revisar" ? CircleHelp : BadgeCheck}>
        <div
          className={cn(
            "rounded-3xl border-2 p-5",
            diagnostico.subsidio === "probable" && "border-ok bg-ok/10",
            diagnostico.subsidio === "no" && "border-border bg-card",
            diagnostico.subsidio === "revisar" && "border-important bg-important/15",
          )}
        >
          <p className="text-xl leading-snug font-black">{t.subsidio(diagnostico.subsidio)}</p>
          <p className="mt-4 text-lg font-extrabold">Lo que pide el subsidio:</p>
          <ul className="mt-2 grid gap-2 text-lg">
            {[
              `Permiso de edificación hasta ${SUBSIDIO.anioMaximoPermiso}`,
              `Hasta ${SUBSIDIO.metrosMaximos} m²`,
              `Avalúo fiscal de hasta ${uf(SUBSIDIO.avaluoMaximoUF)}`,
              "Registro Social de Hogares",
            ].map((requisito) => (
              <li key={requisito} className="flex gap-3">
                <span className="mt-2.5 size-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {requisito}
              </li>
            ))}
          </ul>
        </div>
      </Seccion>

      <Seccion titulo="Dos caminos para mejorarla" icono={House}>
        <div className="grid gap-4 sm:grid-cols-2">
          <article className="flex flex-col rounded-3xl border-2 border-primary bg-card p-5 shadow-card">
            <FileText className="size-10 text-primary-strong" aria-hidden="true" />
            <h3 className="mt-3 text-2xl leading-tight font-black">Camino A · Con subsidio</h3>
            <p className="mt-2 flex-1 text-lg leading-snug">
              Te ayudamos a postular. Nosotros preparamos el informe técnico y la constructora hace la obra. Tú pones
              solo el ahorro mínimo ({uf(SUBSIDIO.ahorroMinimoUF)}, o {uf(SUBSIDIO.ahorroMinimoMayores60UF)} si eres
              mayor de 60).
            </p>
            <Boton className="mt-5" onClick={() => setCamino("subsidio")}>
              Quiero postular
            </Boton>
          </article>

          <article className="flex flex-col rounded-3xl border-2 border-summer bg-card p-5 shadow-card">
            <Hammer className="size-10 text-summer-strong" aria-hidden="true" />
            <h3 className="mt-3 text-2xl leading-tight font-black">Camino B · Obra directa</h3>
            <p className="mt-2 flex-1 text-lg leading-snug">
              Sin trámites. La constructora aliada de Linares cotiza y hace la obra. Paquete Verano desde{" "}
              {uf(PAQUETES.veranoDesdeUF)}, paquete Completo cerca de {uf(PAQUETES.completoUF)}.
            </p>
            <Boton variante="verano" className="mt-5" onClick={() => setCamino("directa")}>
              Quiero una cotización
            </Boton>
          </article>
        </div>
      </Seccion>

      <a
        href={`https://wa.me/?text=${encodeURIComponent(textoCompartir)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(estiloBoton({ variante: "whatsapp" }), "mt-10")}
      >
        <MessageCircle className="size-6" aria-hidden="true" />
        Compartir por WhatsApp
      </a>
      <Boton variante="suave" className="mt-3" onClick={onEmpezarDeNuevo}>
        <RotateCcw className="size-5" aria-hidden="true" />
        Revisar otra casa
      </Boton>

      <FormularioContacto
        camino={camino}
        diagnosticoId={diagnosticoId}
        comuna={comuna}
        onCerrar={() => setCamino(null)}
      />
    </Contenido>
  );
}
