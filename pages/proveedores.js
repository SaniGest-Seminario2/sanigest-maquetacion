import { iniciarCategorias } from "../components/categorias.js";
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

  const cargarCategorias = iniciarCategorias(
    formulario.elements.categoria,
    document.querySelector("#dialogo-categorias"),
    () => "proveedor",
    document.querySelector("#categorias-proveedor"),
    (anterior, nuevo) =>
      registros
        .filter((p) => p.categoria === anterior)
        .forEach((p) => (p.categoria = nuevo)),
  );
  const registros = (datos.proveedores?.rows || []).map((r) => ({
    nombre: r[0],
    contacto: r[1],
    telefono: r[2],
    balance: r[3],
    estado: "Activo",
  }));
  const ficha = document.querySelector("#ficha-proveedor");
  const buscar = document.querySelector("#table-search");
  const filtro = document.querySelector("#table-filter");
  filtro.add(new Option("Activo", "Activo"));
  filtro.add(new Option("Inactivo", "Inactivo"));
  let seleccionado;
  function volver() {
    editor.hidden = ficha.hidden = true;
    listado.hidden = nuevo.hidden = false;
    tabla();
  }
  function tabla() {
    const cuerpo = document.querySelector("#table-body");
    cuerpo.replaceChildren();
    const lista = registros.filter(
      (p) =>
        (!filtro.value || p.estado === filtro.value) &&
        [p.nombre, p.contacto, p.telefono, p.categoria].some((v) =>
          String(v || "")
            .toLowerCase()
            .includes(buscar.value.toLowerCase()),
        ),
    );
    lista.forEach((p) => {
      const fila = cuerpo.insertRow();
      [p.nombre, p.contacto, p.telefono, p.balance].forEach(
        (v) => (fila.insertCell().textContent = v || "—"),
      );
      const acciones = fila.insertCell();
      [
        ["Ver ficha", () => verFicha(p)],
        ["Editar", () => abrir(p)],
      ].forEach(([texto, fn]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-secondary";
        b.textContent = texto;
        b.onclick = fn;
        acciones.append(b);
      });
    });
    if (!lista.length) {
      const c = cuerpo.insertRow().insertCell();
      c.colSpan = 5;
      c.textContent = "No hay proveedores para mostrar.";
    }
    document.querySelector("#row-count").textContent = lista.length;
    document.querySelector("#origen-datos").textContent =
      "Datos de demostración";
  }
  function verFicha(p) {
    listado.hidden = nuevo.hidden = editor.hidden = true;
    ficha.hidden = false;
    const c = document.querySelector("#datos-proveedor");
    c.replaceChildren();
    [
      ["Nombre", p.nombre],
      ["RNC o cédula", p.identificacion],
      ["Contacto", p.contacto],
      ["Teléfono", p.telefono],
      ["Correo", p.correo],
      ["Dirección", p.direccion],
      ["Categoría", p.categoria],
      ["Condición de pago", p.condicion],
      ["Estado", p.estado],
      ["Balance pendiente", p.balance],
    ].forEach(([e, v]) => {
      const d = document.createElement("div");
      const t = document.createElement("strong");
      t.textContent = e;
      const valor = document.createElement("p");
      valor.textContent = v || "No registrado";
      d.append(t, valor);
      c.append(d);
    });
  }
  function abrir(p) {
    seleccionado = p;
    document.querySelector("#titulo-proveedor").textContent = p
      ? "Editar proveedor"
      : "Nuevo proveedor";
    formulario.reset();
    cargarCategorias("");
    if (p)
      Object.entries(p).forEach(([k, v]) => {
        if (formulario.elements[k]) formulario.elements[k].value = v;
      });
    suministros.replaceChildren();
    (p?.suministros || []).forEach((a) => {
      agregarSuministro();
      const fila = suministros.lastElementChild;
      fila.querySelector("select").value = a.id;
      fila.querySelector(".codigo-suministro").value = a.codigo;
      fila.querySelector(".costo-suministro").value = a.costo;
      actualizarCatalogo();
    });
    actualizarPlazo();
    actualizarCatalogo();
    listado.hidden = true;
    nuevo.hidden = true;
    editor.hidden = false;
    formulario.elements.nombre.focus();
  }
  nuevo.addEventListener("click", () => abrir());
  buscar.addEventListener("input", tabla);
  filtro.addEventListener("change", tabla);
  document.querySelector("#volver-proveedor").onclick = volver;
  tabla();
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
    const registro = {
      ...Object.fromEntries(new FormData(formulario)),
      balance: seleccionado?.balance || "RD$ 0.00",
      suministros: [...suministros.children].map((f) => ({
        id: f.querySelector("select").value,
        codigo: f.querySelector(".codigo-suministro").value,
        costo: f.querySelector(".costo-suministro").value,
      })),
    };
    if (seleccionado) Object.assign(seleccionado, registro);
    else registros.push(registro);
    volver();
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", {
        detail: "Cambios de demostración guardados temporalmente.",
      }),
    );
  });
}
