// Interacciones visuales del formulario. No guarda datos todavía.
export function iniciarProveedores(datos = {}) {
  const editor = document.querySelector("#editor-proveedor");
  const listado = document.querySelector(".table-panel");
  const nuevo = document.querySelector("#abrir-formulario");
  const formulario = document.querySelector("#formulario-proveedor");
  const suministros = document.querySelector("#suministros");
  const plantilla = document.querySelector("#plantilla-suministro");
  const catalogo = (datos.productos?.rows || []).filter(
    (fila) => fila[3] === "Activo",
  );
  const agregar = document.querySelector("#agregar-suministro");

  function actualizarCatalogo() {
    const tipo = formulario.elements.tipo.value;
    const disponibles = catalogo.filter(
      (fila) => tipo === "ambos" || fila[1].toLowerCase() === tipo,
    );
    const filas = [...suministros.children];
    const seleccionados = filas.map(
      (fila) => fila.querySelector("select").value,
    );
    document.querySelector("#titulo-suministros").textContent =
      tipo === "producto"
        ? "Productos suministrados"
        : tipo === "servicio"
          ? "Servicios ofrecidos"
          : "Productos y servicios suministrados";
    document.querySelector("#aviso-suministros").textContent =
      disponibles.length
        ? "Selecciona artículos del catálogo de demostración. El costo de compra es independiente del precio de venta."
        : "No hay artículos disponibles para este tipo. El catálogo se cargará desde el backend.";
    filas.forEach((fila, indice) => {
      const selector = fila.querySelector("select");
      const valor = seleccionados[indice];
      selector.replaceChildren(new Option("Seleccionar artículo", ""));
      disponibles.forEach((producto) => {
        const id = String(catalogo.indexOf(producto));
        const opcion = new Option(producto[0], id);
        opcion.disabled = id !== valor && seleccionados.includes(id);
        selector.add(opcion);
      });
      selector.value = disponibles.some(
        (p) => String(catalogo.indexOf(p)) === valor,
      )
        ? valor
        : "";
      fila.querySelector(".numero-suministro").textContent =
        `Artículo ${indice + 1}`;
    });
    agregar.disabled = filas.length >= disponibles.length;
    document.querySelector("#contador-suministros").textContent =
      `${filas.filter((fila) => fila.querySelector("select").value !== "").length} artículos asociados`;
  }

  function agregarSuministro() {
    const fila = plantilla.content.firstElementChild.cloneNode(true);
    fila.querySelector("select").addEventListener("change", () => {
      fila.querySelector(".codigo-suministro").value = "";
      fila.querySelector(".costo-suministro").value = "";
      actualizarCatalogo();
    });
    fila.querySelector(".quitar-suministro").addEventListener("click", () => {
      fila.remove();
      actualizarCatalogo();
    });
    suministros.append(fila);
    actualizarCatalogo();
  }

  function actualizarPlazo() {
    const credito = formulario.elements.condicion.value !== "Contado";
    formulario.elements.plazo.disabled = !credito;
    formulario.elements.plazo.required = credito;
    if (!credito) formulario.elements.plazo.value = "";
  }

  nuevo.addEventListener("click", () => {
    formulario.reset();
    suministros.replaceChildren();
    actualizarPlazo();
    actualizarCatalogo();
    listado.hidden = true;
    nuevo.hidden = true;
    editor.hidden = false;
    formulario.elements.nombre.focus();
  });
  document
    .querySelector("#cancelar-proveedor")
    .addEventListener("click", () => {
      editor.hidden = true;
      listado.hidden = false;
      nuevo.hidden = false;
      nuevo.focus();
    });
  agregar.addEventListener("click", agregarSuministro);
  formulario.elements.tipo.addEventListener("change", () => {
    // Quitar las asociaciones incompatibles con el nuevo tipo.
    [...suministros.children].forEach((fila) => {
      const valor = fila.querySelector("select").value;
      const tipo = formulario.elements.tipo.value;
      if (
        valor === "" ||
        (tipo !== "ambos" && catalogo[Number(valor)][1].toLowerCase() !== tipo)
      )
        fila.remove();
    });
    actualizarCatalogo();
  });
  formulario.elements.condicion.addEventListener("change", actualizarPlazo);
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", {
        detail:
          "Formulario listo. Guardado pendiente de integración con el backend.",
      }),
    );
  });
}
