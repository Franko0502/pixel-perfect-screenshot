import { VALOR_UF } from "./config";

/** 2493000 -> "$2.493.000" */
export function pesos(monto: number): string {
  const entero = Math.round(monto).toString();
  return "$" + entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** 60 -> "60 UF", 5.59 -> "5,6 UF" */
export function uf(cantidad: number): string {
  const redondeado = Math.round(cantidad * 10) / 10;
  const texto = Number.isInteger(redondeado)
    ? redondeado.toString()
    : redondeado.toFixed(1).replace(".", ",");
  return `${texto.replace(/\B(?=(\d{3})+(?!\d))/g, ".")} UF`;
}

export function ufAPesos(cantidad: number): number {
  return cantidad * VALOR_UF;
}

/** 60 -> "60 UF ($2.493.000)" */
export function ufConPesos(cantidad: number): string {
  return `${uf(cantidad)} (${pesos(ufAPesos(cantidad))})`;
}
