import { mostrarTabla, iniciarTabla } from "../components/tabla.js";

export function mostrarPagina() {
  return mostrarTabla("pagar", "Cuentas por pagar");
}

export function iniciarPagina() {
  iniciarTabla();
}
