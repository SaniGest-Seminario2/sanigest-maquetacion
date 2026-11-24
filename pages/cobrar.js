import { iniciarTabla } from "../components/tabla.js";
export function iniciarPagina(registros = []) {
  iniciarTabla("cobrar", registros);
}
