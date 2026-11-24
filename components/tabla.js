// Las pantallas HTML son independientes de los datos.
import { columnas } from "../config/columnas.js";

export function iniciarTabla(id, datos = []) {
  const cuerpo = document.querySelector("#table-body");
  const contador = document.querySelector("#row-count");
  const filtro = document.querySelector("#table-filter");
  const buscador = document.querySelector("#table-search");
  const origen = document.querySelector("#origen-datos");
  if (!cuerpo) return;
  const registros = Array.isArray(datos) ? datos : [];
  if (origen)
    origen.textContent = registros.length
      ? "Datos ficticios de demostración"
      : "Sin registros";
  const opciones = [
    ...new Set(registros.map((fila) => fila[fila.length - 1])),
  ].filter(
    (valor) =>
      typeof valor === "string" &&
      !valor.includes("RD$") &&
      !valor.includes("@") &&
      valor.length < 30,
  );
  opciones.forEach((valor) => {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = valor;
    filtro.append(opcion);
  });
  function mostrarRegistros() {
    const texto = buscador.value.toLocaleLowerCase();
    const estado = filtro.value;
    const encontrados = registros.filter(
      (fila) =>
        fila.some((valor) =>
          String(valor).toLocaleLowerCase().includes(texto),
        ) &&
        (!estado || fila.some((valor) => String(valor) === estado)),
    );
    cuerpo.replaceChildren();
    if (!encontrados.length) {
      const fila = document.createElement("tr");
      const celda = document.createElement("td");
      celda.colSpan = (columnas[id]?.length || 1) + (id === "clientes" ? 1 : 0);
      celda.className = "sin-registros";
      celda.textContent = registros.length
        ? "No hay resultados para esta búsqueda."
        : "Todavía no hay registros. Los datos aparecerán aquí cuando se conecte el backend.";
      fila.append(celda);
      cuerpo.append(fila);
    } else {
      encontrados.forEach((registro) => {
        const fila = document.createElement("tr");
        registro.forEach((valor) => {
          const celda = document.createElement("td");
          celda.textContent = valor;
          fila.append(celda);
        });
        if (id === "clientes") {
          const celda = document.createElement("td");
          const boton = document.createElement("button");
          boton.type = "button";
          boton.className = "btn-secondary";
          boton.textContent = "Editar";
          boton.addEventListener("click", () => abrirFormulario(registro));
          celda.append(boton);
          fila.append(celda);
        }
        cuerpo.append(fila);
      });
    }
    contador.textContent = encontrados.length;
  }
  buscador.addEventListener("input", mostrarRegistros);
  filtro.addEventListener("change", mostrarRegistros);
  mostrarRegistros();

  const modal = document.querySelector("#modal-modulo");
  if (!modal) return;
  const formulario = modal.querySelector("form");
  const titulo = modal.querySelector("#titulo-formulario");
  const tituloOriginal = titulo.textContent;
  function abrirFormulario(registro = null) {
    formulario.reset();
    titulo.textContent = registro ? "Editar cliente" : tituloOriginal;
    if (registro && id === "clientes") {
      ["campo0", "campo1", "campo2", "campo3"].forEach((nombre, indice) => {
        formulario.elements[nombre].value =
          registro[indice < 3 ? indice : 4] || "";
      });
    }
    modal.showModal();
  }
  document
    .querySelector("#abrir-formulario")
    ?.addEventListener("click", () => abrirFormulario());
  modal
    .querySelectorAll(".cerrar-modal")
    .forEach((boton) => boton.addEventListener("click", () => modal.close()));
  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) modal.close();
  });
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", {
        detail:
          "Formulario visual listo. Guardado pendiente de integración con el backend.",
      }),
    );
    modal.close();
  });
}
