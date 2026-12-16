import { AppWindow, BedDouble, Camera, Check, Droplets, Heater, House, Images } from "lucide-react";
import { useRef, type ChangeEvent, type ReactNode } from "react";

import type { FotoGuiada } from "@/lib/casa-tibia/contenido";
import type { FotoId } from "@/lib/casa-tibia/tipos";

import { Boton, Contenido, Titulo } from "./base";

function DibujoTecho() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-24" aria-hidden="true">
      <path d="M2 12 12 4l10 8" />
      <path d="M5 10v9h14v-9" strokeDasharray="2 3" />
      <path d="M9 9.5h6" />
    </svg>
  );
}

const DIBUJOS: Record<FotoId, ReactNode> = {
  fachada: <House className="size-24" aria-hidden="true" />,
  techo: <DibujoTecho />,
  ventana: <AppWindow className="size-24" aria-hidden="true" />,
  muro: <Droplets className="size-24" aria-hidden="true" />,
  calefactor: <Heater className="size-24" aria-hidden="true" />,
  pieza: <BedDouble className="size-24" aria-hidden="true" />,
};

interface Props {
  foto: FotoGuiada;
  url: string | null;
  onFoto: (url: string | null) => void;
  onSeguir: () => void;
}

export function PantallaFoto({ foto, url, onFoto, onSeguir }: Props) {
  const camara = useRef<HTMLInputElement>(null);
  const galeria = useRef<HTMLInputElement>(null);

  function alElegir(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo || !archivo.type.startsWith("image/")) return;
    onFoto(URL.createObjectURL(archivo));
  }

  return (
    <Contenido>
      <Titulo>{foto.titulo}</Titulo>
      <p className="mt-3 text-xl leading-snug">{foto.instruccion}</p>

      <div className="mt-6 flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-input bg-primary/10 text-primary-strong">
        {url ? (
          <img src={url} alt={`Tu foto: ${foto.titulo}`} className="size-full object-cover" />
        ) : (
          DIBUJOS[foto.id]
        )}
      </div>

      {/* capture="environment" abre la cámara trasera del celular */}
      <input
        ref={camara}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-label={`Sacar foto con la cámara: ${foto.titulo}`}
        onChange={alElegir}
      />
      <input
        ref={galeria}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-label={`Subir foto de la galería: ${foto.titulo}`}
        onChange={alElegir}
      />

      {url ? (
        <>
          <p className="mt-4 flex items-center gap-2 text-lg font-extrabold text-ok">
            <Check className="size-6" strokeWidth={3} aria-hidden="true" />
            <span className="text-foreground">¡Foto lista!</span>
          </p>
          <Boton className="mt-4" onClick={onSeguir}>
            Seguir
          </Boton>
          <Boton variante="contorno" className="mt-3" onClick={() => camara.current?.click()}>
            <Camera className="size-6" aria-hidden="true" />
            Sacar otra foto
          </Boton>
        </>
      ) : (
        <>
          <Boton className="mt-6" onClick={() => camara.current?.click()}>
            <Camera className="size-6" aria-hidden="true" />
            Sacar foto
          </Boton>
          <Boton variante="contorno" className="mt-3" onClick={() => galeria.current?.click()}>
            <Images className="size-6" aria-hidden="true" />
            Subir de la galería
          </Boton>
          <Boton variante="suave" className="mt-2" onClick={onSeguir}>
            No tengo esta foto, seguir
          </Boton>
        </>
      )}
    </Contenido>
  );
}
