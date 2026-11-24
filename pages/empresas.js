// Controlador del módulo Empresas y usuarios. Su estructura visual está en empresas.html.
import { iniciarTabla } from "../components/tabla.js";
export function iniciarPagina(registros = []) {
  iniciarTabla("empresas", registros);
}
