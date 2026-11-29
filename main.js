import { iniciarAcceso } from "./pages/acceso.js";
import "./components/sidebar.js";
import "./components/header.js";
import { modules } from "./components/sidebar.js";
import { iniciarTabla } from "./components/tabla.js";

import { iniciarProveedores } from "./pages/proveedores.js";
import { iniciarFactura } from "./pages/facturacion.js";
import { iniciarClientes } from "./pages/clientes.js";
import { iniciarProductos } from "./pages/productos.js";

import { iniciarVentas } from "./pages/ventas.js";
import { iniciarCaja } from "./pages/caja.js";
import { iniciarCompras } from "./pages/compras.js";
import { iniciarMovimientos } from "./pages/movimientos.js";

const app = document.querySelector("#app");
app.innerHTML = `
  <sani-sidebar></sani-sidebar>
  <div class="workspace">
    <sani-header></sani-header>
    <main id="page-content" tabindex="-1"></main>
  </div>
  <div id="toast" role="status" aria-live="polite"></div>
`;

// Los ejemplos son OPCIONALES: si el archivo no existe, la aplicación sigue funcionando.
// Para trabajar sin ejemplos, puedes eliminar data/ejemplos.js.
let datosEjemplo = {};
try {
  const modulo = await import("./data/ejemplos.js");
  datosEjemplo = modulo.datosEjemplo || {};
} catch {
  datosEjemplo = {};
}

let navegacionActual = 0;
async function mostrarPagina() {
  const id = location.hash.slice(1) || "login";
  const rutas = {
    login: "auth/login",
    registro: "auth/registro",
    perfil: "auth/perfil",
    "sesion-expirada": "auth/sesion-expirada",
    bienvenida: "onboarding/bienvenida",
    "registrar-empresa": "onboarding/registrar-empresa",
    "aceptar-invitacion": "onboarding/aceptar-invitacion",
    "empresas-autorizadas": "onboarding/empresas-autorizadas",
  };
  const externa = Boolean(rutas[id] && id !== "perfil");
  app.classList.toggle("sg-exterior", externa);
  const titulo =
    modules.find((modulo) => modulo[0] === id)?.[1] || (rutas[id] ? id : null);
  const contenido = document.querySelector("#page-content");
  const navegacion = ++navegacionActual;
  contenido.onclick = contenido.oninput = contenido.onsubmit = null;
  if (!titulo) {
    contenido.innerHTML = "<h1>Página no encontrada</h1>";
    return;
  }
  document.title = `${titulo} | SaniGest`;
  try {
    const respuesta = await fetch(`./pages/${rutas[id] || id}.html`);
    if (!respuesta.ok) throw new Error("No se encontró la plantilla");
    const html = await respuesta.text();
    if (navegacion !== navegacionActual) return;
    contenido.innerHTML = html;
    if (rutas[id] || id === "empresas") {
      iniciarAcceso(contenido);
      return;
    }
    if (
      id !== "dashboard" &&
      id !== "clientes" &&
      id !== "productos" &&
      id !== "proveedores" &&
      id !== "ventas" &&
      id !== "caja" &&
      id !== "compras" &&
      id !== "movimientos"
    )
      iniciarTabla(id, datosEjemplo[id]?.rows || []);
    if (id === "facturacion") iniciarFactura(datosEjemplo);
    if (id === "proveedores") iniciarProveedores(datosEjemplo);
    if (id === "clientes") iniciarClientes(datosEjemplo);
    if (id === "productos") iniciarProductos(datosEjemplo);
    if (id === "ventas") iniciarVentas(datosEjemplo);
    if (id === "caja") iniciarCaja(datosEjemplo);
    if (id === "compras") iniciarCompras(datosEjemplo);
    if (id === "movimientos") iniciarMovimientos(datosEjemplo);
  } catch (error) {
    if (navegacion !== navegacionActual) return;
    contenido.textContent =
      "No se pudo cargar esta pantalla. Comprueba que el servidor local esté iniciado.";
    console.error(error);
  }
}
window.addEventListener("hashchange", mostrarPagina);
mostrarPagina();

let tiempoMensaje;
function mostrarMensaje(texto) {
  const mensaje = document.querySelector("#toast");
  mensaje.textContent = texto;
  mensaje.classList.add("show");
  clearTimeout(tiempoMensaje);
  tiempoMensaje = setTimeout(() => mensaje.classList.remove("show"), 3500);
}
document.addEventListener("sanigest:mensaje", (evento) =>
  mostrarMensaje(evento.detail),
);
document.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-demo]");
  if (boton)
    mostrarMensaje(
      `${boton.dataset.demo}: pendiente de integración con el backend.`,
    );
});
