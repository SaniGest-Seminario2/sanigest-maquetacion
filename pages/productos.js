import { iniciarCategorias } from "../components/categorias.js";
export function iniciarProductos(datos = {}) {
  const ejemplos = [
    ["Consultoría", 8000, null, null],
    ["Consultoría", 16000, null, null],
    ["Servicios profesionales", 1200, null, null],
    ["Materiales de oficina", 250, 120, 20],
    ["Tecnología", 850, 3, 5],
    ["Tecnología", 32000, 0, 2],
  ];
  const registros = (datos.productos?.rows || []).map((fila, i) => {
    const [categoria, costo, stock, minimo] = ejemplos[i] || [
      "Otros",
      null,
      null,
      null,
    ];
    return {
      nombre: fila[0],
      tipo: fila[1],
      precio: Number(fila[2].replace(/[^0-9.]/g, "")),
      estado: fila[3],
      sku:
        (fila[1] === "Producto" ? "PRO" : "SER") +
        "-" +
        String(i + 1).padStart(3, "0"),
      categoria,
      costo,
      stock,
      minimo,
    };
  });
  const $ = (id) => document.getElementById(id);
  const form = $("form-articulo");
  const campos = form.elements;
  const moneda = (n) =>
    n == null
      ? "—"
      : "RD$ " +
        n.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  const estadoStock = (p) =>
    p.stock == null
      ? "No aplica"
      : p.stock === 0
        ? "Agotado"
        : p.stock === p.minimo
          ? "En el mínimo"
          : p.stock < p.minimo
            ? "Stock bajo"
            : "Disponible";
  const cargarCategorias = iniciarCategorias(
    campos.categoria,
    $("dialogo-categorias"),
    () => campos.tipo.value,
    $("categorias-articulo"),
    (anterior, nuevo) =>
      registros
        .filter((p) => p.tipo === campos.tipo.value && p.categoria === anterior)
        .forEach((p) => (p.categoria = nuevo)),
  );
  let seleccionado;
  function vista(id) {
    ["listado-articulos", "editor-articulo", "ficha-articulo"].forEach(
      (v) => ($(v).hidden = v !== id),
    );
    $("nuevo-articulo").hidden = id !== "listado-articulos";
  }
  function detalle(contenedor, etiqueta, valor) {
    const div = document.createElement("div");
    const small = document.createElement("small");
    const strong = document.createElement("strong");
    small.textContent = etiqueta;
    strong.textContent = valor;
    div.append(small, strong);
    contenedor.append(div);
  }
  [
    ["Total de artículos", registros.length],
    [
      "Productos físicos",
      registros.filter((p) => p.tipo === "Producto").length,
    ],
    ["Servicios", registros.filter((p) => p.tipo === "Servicio").length],
    [
      "Stock bajo o agotado",
      registros.filter((p) => p.stock != null && p.stock <= p.minimo).length,
    ],
  ].forEach(([e, v]) => detalle($("indicadores-articulos"), e, v));
  $("origen-articulos").textContent = registros.length
    ? "Datos de demostración"
    : "Sin registros";
  function tabla() {
    const cuerpo = $("filas-articulos");
    cuerpo.replaceChildren();
    const lista = registros.filter(
      (p) =>
        [p.nombre, p.sku, p.categoria].some((v) =>
          v.toLowerCase().includes($("buscar-articulo").value.toLowerCase()),
        ) &&
        (!$("tipo-articulo").value || p.tipo === $("tipo-articulo").value) &&
        (!$("stock-articulo").value ||
          estadoStock(p) === $("stock-articulo").value),
    );
    lista.forEach((p) => {
      const fila = cuerpo.insertRow();
      [
        p.sku,
        p.nombre,
        p.tipo,
        moneda(p.costo),
        moneda(p.precio),
        p.minimo ?? "—",
        p.stock ?? "—",
        p.estado + (p.stock == null ? "" : " · " + estadoStock(p)),
      ].forEach((v) => (fila.insertCell().textContent = v));
      fila.cells[6].className =
        p.stock == null
          ? "stock-na"
          : p.stock === 0 || p.stock < p.minimo
            ? "stock-bajo"
            : p.stock === p.minimo
              ? "stock-minimo"
              : "stock-ok";
      const acciones = fila.insertCell();
      [
        ["Ver ficha", () => ficha(p)],
        ["Editar", () => editor(p)],
      ].forEach(([t, fn]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-secondary";
        b.textContent = t;
        b.addEventListener("click", fn);
        acciones.append(b);
      });
    });
    if (!lista.length) {
      const c = cuerpo.insertRow().insertCell();
      c.colSpan = 9;
      c.className = "sin-registros";
      c.textContent = registros.length
        ? "No hay resultados."
        : "Todavía no hay artículos registrados.";
    }
    $("cantidad-articulos").textContent = lista.length;
  }
  function opciones(select, valores) {
    select.replaceChildren(...valores.map((v) => new Option(v, v)));
  }
  function actualizarTipo() {
    const fisico = campos.tipo.value === "Producto";
    cargarCategorias();
    opciones(
      campos.unidad,
      fisico
        ? ["Unidad", "Caja", "Paquete", "Libra", "Kilogramo", "Litro", "Metro"]
        : ["Servicio", "Hora", "Día", "Mes", "Proyecto"],
    );
    document.querySelectorAll("[data-fisico]").forEach((e) => {
      e.hidden = !fisico;
      e.querySelector("input").disabled = !fisico;
    });
    $("inventario-articulo").hidden = !fisico;
    campos.control.disabled = !fisico;
    actualizarStock();
  }
  function actualizarStock() {
    const activo = campos.tipo.value === "Producto" && campos.control.checked;
    $("campos-stock").hidden = !activo;
    $("campos-stock")
      .querySelectorAll("input")
      .forEach(
        (e) => (e.disabled = !activo || (e.name === "stock" && !!seleccionado)),
      );
  }
  function calcular() {
    const p = Number(campos.precio.value) || 0,
      c = Number(campos.costo.value) || 0;
    $("precio-final").textContent = moneda(
      p * (1 + Number(campos.itbis.value) / 100),
    );
    $("beneficio-articulo").textContent = moneda(p - c);
    $("margen-articulo").textContent = p
      ? (((p - c) / p) * 100).toFixed(2) + "%"
      : "—";
  }
  (datos.proveedores?.rows || []).forEach((p) =>
    campos.proveedor.add(new Option(p[0], p[0])),
  );
  function editor(p) {
    seleccionado = p;
    form.reset();
    if (p) campos.tipo.value = p.tipo;
    actualizarTipo();
    if (p) {
      [
        "nombre",
        "sku",
        "categoria",
        "costo",
        "precio",
        "estado",
        "stock",
        "minimo",
      ].forEach((k) => {
        if (p[k] != null) campos[k].value = p[k];
      });
      campos.control.checked = p.stock != null;
    }
    actualizarStock();
    calcular();
    $("titulo-articulo").textContent = p ? "Editar artículo" : "Nuevo artículo";
    vista("editor-articulo");
    campos.nombre.focus();
  }
  function ficha(p) {
    seleccionado = p;
    $("nombre-articulo").textContent = p.nombre;
    $("detalle-articulo").textContent =
      p.sku + " · " + p.categoria + " · " + p.estado;
    vista("ficha-articulo");
    pestana("general");
  }
  function pestana(tab) {
    const p = seleccionado;
    const c = $("contenido-articulo");
    c.replaceChildren();
    document.querySelectorAll("[data-articulo-tab]").forEach((b) => {
      b.hidden =
        b.dataset.articuloTab === "inventario" && p.tipo === "Servicio";
      b.setAttribute("aria-pressed", String(b.dataset.articuloTab === tab));
    });
    if (tab === "general")
      [
        ["Tipo", p.tipo],
        ["Costo", moneda(p.costo)],
        ["Precio sin ITBIS", moneda(p.precio)],
        ["Beneficio bruto", p.costo == null ? "—" : moneda(p.precio - p.costo)],
        [
          "Margen bruto",
          p.costo != null && p.precio
            ? (((p.precio - p.costo) / p.precio) * 100).toFixed(2) + "%"
            : "—",
        ],
        ["ITBIS", "Pendiente de clasificación fiscal"],
      ].forEach(([e, v]) => detalle(c, e, v));
    else if (tab === "inventario")
      [
        ["Existencias", p.stock ?? "Sin control"],
        ["Stock mínimo", p.minimo ?? "—"],
        ["Estado de stock", estadoStock(p)],
        [
          "Valor estimado",
          p.stock != null && p.costo != null ? moneda(p.stock * p.costo) : "—",
        ],
      ].forEach(([e, v]) => detalle(c, e, v));
    else if (tab === "historial") mostrarHistorial(c, p);
    else
      c.textContent =
        tab === "proveedores"
          ? "Asociaciones de proveedores pendientes de integración."
          : "Historial de movimientos pendiente de integración.";
  }
  function mostrarHistorial(c, p) {
    const inventario = p.tipo === "Producto" && p.stock != null;
    const plantilla = $("plantilla-historial").content.cloneNode(true);
    c.append(plantilla);
    const titulo = c.querySelector("h3");
    titulo.textContent = inventario
      ? "Historial de inventario"
      : "Historial de operaciones";
    const filtro = c.querySelector("select");
    (inventario
      ? ["Entrada", "Salida", "Ajuste", "Devolución"]
      : ["Venta", "Compra"]
    ).forEach((t) => filtro.add(new Option(t, t)));
    c.querySelector("th:last-child").textContent = inventario
      ? "Saldo"
      : "Importe";
    const filas =
      p.sku === "PRO-004"
        ? [
            ["2026-11-20", "Entrada", "COM-0012", 100, 100],
            ["2026-11-22", "Salida", "FAC-0021", -15, 85],
            ["2026-11-24", "Entrada", "COM-0015", 50, 135],
            ["2026-11-28", "Salida", "FAC-0032", -15, 120],
          ]
        : p.sku === "SER-001"
          ? [
              ["2026-11-21", "Venta", "FAC-0020", 1, 15000],
              ["2026-11-25", "Venta", "FAC-0028", 2, 30000],
            ]
          : [];
    const [desde, hasta] = c.querySelectorAll("input[type=date]");
    function render() {
      const cuerpo = c.querySelector("tbody");
      cuerpo.replaceChildren();
      const encontrados = filas.filter(
        (r) =>
          (!filtro.value || r[1] === filtro.value) &&
          (!desde.value || r[0] >= desde.value) &&
          (!hasta.value || r[0] <= hasta.value),
      );
      encontrados.forEach((r) => {
        const fila = cuerpo.insertRow();
        [r[0], r[1], r[2], r[3], inventario ? r[4] : moneda(r[4])].forEach(
          (v) => (fila.insertCell().textContent = v),
        );
      });
      if (!encontrados.length) {
        const celda = cuerpo.insertRow().insertCell();
        celda.colSpan = 5;
        celda.textContent = "No hay movimientos para mostrar.";
      }
    }
    [desde, hasta, filtro].forEach((e) => e.addEventListener("change", render));
    render();
  }
  $("buscar-articulo").addEventListener("input", tabla);
  ["tipo-articulo", "stock-articulo"].forEach((id) =>
    $(id).addEventListener("change", tabla),
  );
  $("nuevo-articulo").addEventListener("click", () => editor());
  ["cancelar-articulo", "volver-articulos"].forEach((id) =>
    $(id).addEventListener("click", () => vista("listado-articulos")),
  );
  campos.tipo.addEventListener("change", actualizarTipo);
  campos.control.addEventListener("change", actualizarStock);
  form.addEventListener("input", calcular);
  form.addEventListener("change", calcular);
  document
    .querySelectorAll("[data-articulo-tab]")
    .forEach((b) =>
      b.addEventListener("click", () => pestana(b.dataset.articuloTab)),
    );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", {
        detail: "Guardado pendiente de integración con el backend.",
      }),
    );
  });
  tabla();
}
