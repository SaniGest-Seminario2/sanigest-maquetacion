export function iniciarClientes(datos = {}) {
  const registros = (datos.clientes?.rows || []).map((fila, indice) => ({
    nombre: fila[0],
    telefono: fila[1],
    correo: fila[2],
    saldo: fila[3],
    estado: fila[4],
    tipo: "fisica",
    pago: indice < 2 ? "Crédito" : "Contado",
  }));
  const buscar = document.querySelector("#buscar-cliente");
  const filtro = document.querySelector("#filtrar-cliente");
  const cuerpo = document.querySelector("#filas-clientes");
  const formulario = document.querySelector("#form-cliente");
  const nuevo = document.querySelector("#nuevo-cliente");
  let seleccionado;
  const monto = (valor) => Number(String(valor).replace(/[^0-9.-]/g, "")) || 0;
  const moneda = (valor) =>
    "RD$ " +
    valor.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  function mostrarVista(id) {
    ["listado-clientes", "editor-cliente", "ficha-cliente"].forEach(
      (vista) => (document.getElementById(vista).hidden = vista !== id),
    );
    nuevo.hidden = id !== "listado-clientes";
  }
  function agregarTexto(contenedor, etiqueta, valor) {
    const bloque = document.createElement("div");
    const titulo = document.createElement("small");
    titulo.textContent = etiqueta;
    const texto = document.createElement("strong");
    texto.textContent = valor;
    bloque.append(titulo, texto);
    contenedor.append(bloque);
  }
  const indicadores = document.querySelector("#indicadores-clientes");
  [
    ["Total de clientes", registros.length],
    ["Clientes activos", registros.filter((c) => c.estado === "Activo").length],
    ["Con saldo pendiente", registros.filter((c) => monto(c.saldo) > 0).length],
    [
      "Balance pendiente",
      moneda(registros.reduce((s, c) => s + monto(c.saldo), 0)),
    ],
  ].forEach(([titulo, valor]) => agregarTexto(indicadores, titulo, valor));
  document.querySelector("#origen-clientes").textContent = registros.length
    ? "Datos ficticios de demostración"
    : "Sin registros";
  function mostrarTabla() {
    cuerpo.replaceChildren();
    const encontrados = registros.filter(
      (c) =>
        Object.values(c).some((v) =>
          String(v).toLowerCase().includes(buscar.value.toLowerCase()),
        ) &&
        (!filtro.value || c.estado === filtro.value),
    );
    encontrados.forEach((c) => {
      const fila = cuerpo.insertRow();
      [
        c.nombre,
        c.tipo === "fisica" ? "Persona física" : "Persona jurídica",
        c.telefono,
        c.pago,
        c.saldo,
        c.estado,
      ].forEach((v) => (fila.insertCell().textContent = v));
      const acciones = fila.insertCell();
      [
        ["Ver ficha", () => abrirFicha(c)],
        ["Editar", () => abrirEditor(c)],
      ].forEach(([texto, accion]) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-secondary";
        boton.textContent = texto;
        boton.addEventListener("click", accion);
        acciones.append(boton);
      });
    });
    if (!encontrados.length) {
      const celda = cuerpo.insertRow().insertCell();
      celda.colSpan = 7;
      celda.className = "sin-registros";
      celda.textContent = registros.length
        ? "No hay resultados."
        : "Todavía no hay clientes registrados.";
    }
    document.querySelector("#cantidad-clientes").textContent =
      encontrados.length;
  }
  function actualizarCampos() {
    const empresa = formulario.elements.tipo.value === "juridica";
    document.querySelector("#etiqueta-nombre").textContent = empresa
      ? "Razón social *"
      : "Nombre completo *";
    document.querySelector("#etiqueta-identificacion").textContent = empresa
      ? "RNC"
      : "Cédula o RNC";
    document.querySelector("#etiqueta-contacto").textContent = empresa
      ? "Persona de contacto"
      : "Teléfono alternativo";
    document.querySelector("#campo-comercial").hidden = !empresa;
    formulario.elements.comercial.disabled = !empresa;
    const credito = formulario.elements.pago.value !== "Contado";
    document.querySelectorAll(".campo-credito").forEach((c) => {
      c.hidden = !credito;
      c.querySelector("input,select").disabled = !credito;
    });
  }
  function abrirEditor(cliente) {
    formulario.reset();
    document.querySelector("#titulo-cliente").textContent = cliente
      ? "Editar cliente"
      : "Nuevo cliente";
    if (cliente)
      Object.entries(cliente).forEach(([campo, valor]) => {
        if (formulario.elements[campo])
          formulario.elements[campo].value = valor;
      });
    actualizarCampos();
    mostrarVista("editor-cliente");
    formulario.elements.nombre.focus();
  }
  function abrirFicha(cliente) {
    seleccionado = cliente;
    document.querySelector("#nombre-ficha").textContent = cliente.nombre;
    document.querySelector("#tipo-ficha").textContent =
      (cliente.tipo === "fisica" ? "Persona física" : "Persona jurídica") +
      " · " +
      cliente.estado;
    mostrarVista("ficha-cliente");
    mostrarPestana("general");
  }
  function mostrarPestana(pestana) {
    document
      .querySelectorAll("[data-pestana]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.pestana === pestana)),
      );
    const contenido = document.querySelector("#contenido-ficha");
    contenido.replaceChildren();
    const c = seleccionado;
    if (pestana === "general") {
      [
        ["Teléfono", c.telefono],
        ["Correo", c.correo],
        ["Condición de pago", c.pago],
        ["Balance pendiente", c.saldo],
        ["Límite de crédito", "Sin información"],
        ["Crédito disponible", "Sin información"],
      ].forEach(([e, v]) => agregarTexto(contenido, e, v));
    } else if (pestana === "facturas") {
      const facturas = (datos.facturacion?.rows || []).filter(
        (f) => f[1] === c.nombre,
      );
      facturas.forEach((f) =>
        agregarTexto(contenido, f[0] + " · " + f[2], f[3] + " · " + f[4]),
      );
      if (!facturas.length)
        contenido.textContent = "No hay facturas disponibles.";
    } else if (pestana === "pagos")
      contenido.textContent =
        "Historial de pagos pendiente de integración con el backend.";
    else {
      agregarTexto(contenido, "Balance pendiente", c.saldo);
      agregarTexto(
        contenido,
        "Total facturado y pagos recibidos",
        "Pendiente de integración",
      );
    }
  }
  buscar.addEventListener("input", mostrarTabla);
  filtro.addEventListener("change", mostrarTabla);
  nuevo.addEventListener("click", () => abrirEditor());
  document
    .querySelector("#cancelar-cliente")
    .addEventListener("click", () => mostrarVista("listado-clientes"));
  document
    .querySelector("#volver-clientes")
    .addEventListener("click", () => mostrarVista("listado-clientes"));
  formulario.elements.tipo.addEventListener("change", actualizarCampos);
  formulario.elements.pago.addEventListener("change", actualizarCampos);
  document
    .querySelectorAll("[data-pestana]")
    .forEach((b) =>
      b.addEventListener("click", () => mostrarPestana(b.dataset.pestana)),
    );
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", {
        detail: "Guardado pendiente de integración con el backend.",
      }),
    );
  });
  mostrarTabla();
}
