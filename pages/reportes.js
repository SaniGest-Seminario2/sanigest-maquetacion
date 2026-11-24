import { mostrarTabla, iniciarTabla } from "../components/tabla.js";

export function mostrarPagina() {
  return mostrarTabla("reportes", "Reportes financieros");
}

export function iniciarPagina() {
  iniciarTabla();
}
