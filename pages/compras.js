import { dinero, indicadores, fila } from "./ventas.js";

export function iniciarCompras(datos = {}) {
  const q = (id) => document.getElementById(id);
  const form = q("form-compra");
  const campos = form.elements;
  const lineas = q("lineas-compra");
  const meses = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  const monto = (texto) => Number(String(texto).replace(/[^0-9.]/g, "")) || 0;
  const registros = (datos.compras?.rows || []).map((r, i) => {
    const [dia, mes, anio] = r[2].split(" ");
    const total = monto(r[4]);
    return {
      id: `DEMO-${i + 1}`,
      concepto: r[0],
      proveedor: r[1],
      fecha: `${anio}-${String(meses.indexOf(mes) + 1).padStart(2, "0")}-${dia.padStart(2, "0")}`,
      categoria: r[3],
      tipo: r[3] === "Mantenimiento" ? "Gasto" : "Compra",
      total,
      saldo: r[5] === "Pagado" ? 0 : total,
      estado: r[5],
    };
  });
  const productos = (datos.productos?.rows || []).filter(
    (r) => r[1] === "Producto" && r[3] === "Activo",
  );
  for (const p of datos.proveedores?.rows || [])
    campos.proveedor.add(new Option(p[0], p[0]));
  const mensaje = (texto) =>
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", { detail: texto }),
    );
  function vista(nombre) {
    q("listado-compras").hidden = nombre !== "lista";
    q("editor-compra").hidden = nombre !== "editor";
    q("ficha-compra").hidden = nombre !== "ficha";
    q("nueva-compra").hidden = nombre !== "lista";
  }
  function mostrar() {
    const buscar = q("buscar-compra").value.toLowerCase();
    const tipo = q("tipo-compra").value,
      estado = q("estado-compra").value;
    const desde = q("compra-desde").value,
      hasta = q("compra-hasta").value;
    const lista = registros.filter(
      (r) =>
        `${r.id} ${r.concepto} ${r.proveedor}`.toLowerCase().includes(buscar) &&
        (!tipo || r.tipo === tipo) &&
        (!estado || r.estado === estado) &&
        (!desde || r.fecha >= desde) &&
        (!hasta || r.fecha <= hasta),
    );
    const sumar = (arr, campo) => arr.reduce((s, r) => s + r[campo], 0);
    const total = sumar(lista, "total"),
      saldo = sumar(lista, "saldo");
    indicadores(q("indicadores-compras"), [
      [
        "Compras",
        dinero(
          sumar(
            lista.filter((r) => r.tipo === "Compra"),
            "total",
          ),
        ),
      ],
      [
        "Gastos operativos",
        dinero(
          sumar(
            lista.filter((r) => r.tipo === "Gasto"),
            "total",
          ),
        ),
      ],
      [
        "Activos",
        dinero(
          sumar(
            lista.filter((r) => r.tipo === "Activo"),
            "total",
          ),
        ),
      ],
      ["Saldo pendiente", dinero(saldo)],
      ["Importe pagado de estas operaciones", dinero(total - saldo)],
      ["Total de operaciones", dinero(total)],
    ]);
    const tabla = q("filas-compras");
    tabla.replaceChildren();
    lista.forEach((r) =>
      fila(
        tabla,
        [
          r.id,
          r.concepto,
          r.proveedor,
          r.fecha,
          r.tipo,
          dinero(r.total),
          dinero(r.saldo),
          r.estado,
        ],
        () => ficha(r),
        "Ver detalle",
      ),
    );
    if (!lista.length) {
      const td = tabla.insertRow().insertCell();
      td.colSpan = 9;
      td.textContent = "No hay operaciones para mostrar";
      td.className = "sin-registros";
    }
    q("cantidad-compras").textContent =
      `Mostrando ${lista.length} registros${registros.length ? " de demostración" : ""}`;
  }
  function calcular() {
    let subtotal = 0,
      descuento = 0,
      impuesto = 0;
    if (campos.tipo.value === "Gasto") {
      subtotal = Math.max(0, Number(campos.importe.value) || 0);
      impuesto = (subtotal * Number(campos.impuesto.value)) / 100;
    } else
      for (const l of lineas.children) {
        const n = (clase) =>
          Math.max(0, Number(l.querySelector(clase).value) || 0);
        const bruto = n(".cantidad-compra") * n(".costo-compra");
        const rebaja = (bruto * Math.min(100, n(".rebaja-compra"))) / 100;
        const itbis = ((bruto - rebaja) * n(".tasa-compra")) / 100;
        subtotal += bruto;
        descuento += rebaja;
        impuesto += itbis;
        l.querySelector(".total-linea-compra").textContent = dinero(
          bruto - rebaja + itbis,
        );
      }
    q("subtotal-compra").textContent = dinero(subtotal);
    q("descuento-compra").textContent = dinero(descuento);
    q("itbis-compra").textContent = dinero(impuesto);
    q("total-compra").textContent = dinero(subtotal - descuento + impuesto);
  }
  function actualizarTipo() {
    const gasto = campos.tipo.value === "Gasto",
      activo = campos.tipo.value === "Activo",
      credito = campos.pago.value === "Crédito";
    q("detalle-gasto").hidden = !gasto;
    q("detalle-adquisicion").hidden = gasto;
    q("recepcion-compra").hidden = gasto || activo;
    q("categoria-activo").hidden = !activo;
    q("vencimiento-compra").hidden = !credito;
    campos.vencimiento.required = credito;
    campos.concepto.required = gasto;
    q("detalle-gasto")
      .querySelectorAll("input,select")
      .forEach((e) => (e.disabled = !gasto));
    q("detalle-adquisicion")
      .querySelectorAll("input,select")
      .forEach((e) => (e.disabled = gasto));
    q("titulo-lineas-compra").textContent = activo
      ? "Detalle de activos"
      : "Productos adquiridos";
    for (const l of lineas.children) {
      l.querySelector(".producto-compra").hidden = activo;
      l.querySelector(".nombre-activo").hidden = !activo;
      l.querySelector(".articulo-compra").required = !gasto && !activo;
      l.querySelector(".descripcion-activo").required = !gasto && activo;
    }
    q("aviso-compra").textContent = credito
      ? "La obligación pendiente se gestionará en Cuentas por pagar."
      : "El desembolso debe registrarse y confirmarse en Cuentas por pagar.";
    calcular();
  }
  function agregar() {
    const l = q("plantilla-linea-compra").content.firstElementChild.cloneNode(
      true,
    );
    const select = l.querySelector(".articulo-compra");
    productos.forEach((p) => select.add(new Option(p[0], p[0])));
    select.addEventListener("change", () => {
      const costos = {
        "Papel bond A4": 250,
        "Cartucho de tinta": 850,
        "Computadora portátil": 32000,
      };
      l.querySelector(".costo-compra").value = costos[select.value] || 0;
      calcular();
    });
    l.querySelector(".quitar-compra").onclick = () => {
      l.remove();
      calcular();
    };
    lineas.append(l);
    actualizarTipo();
  }
  function ficha(r) {
    vista("ficha");
    q("titulo-ficha-compra").textContent = `${r.id} · ${r.proveedor}`;
    indicadores(q("resumen-compra"), [
      ["Total", dinero(r.total)],
      ["Pagado", dinero(r.total - r.saldo)],
      ["Pendiente", dinero(r.saldo)],
    ]);
    const textos = {
      detalle: `${r.concepto} · ${r.fecha} · ${r.categoria}. El documento fiscal y las líneas detalladas están pendientes de integración.`,
      recepcion: "No hay recepciones disponibles en los datos de ejemplo.",
      pagos: `Importe pagado: ${dinero(r.total - r.saldo)}. Historial de pagos pendiente de integración.`,
      documentos: "No hay documentos adjuntos disponibles.",
    };
    const botones = q("ficha-compra").querySelectorAll("[data-compra-tab]");
    function tab(id) {
      q("contenido-compra").textContent = textos[id];
      botones.forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.compraTab === id)),
      );
    }
    botones.forEach((b) => (b.onclick = () => tab(b.dataset.compraTab)));
    tab("detalle");
  }
  q("nueva-compra").onclick = () => {
    form.reset();
    lineas.replaceChildren();
    campos.fecha.value = new Date().toISOString().slice(0, 10);
    agregar();
    vista("editor");
  };
  q("cancelar-compra").onclick = q("volver-compras").onclick = () =>
    vista("lista");
  q("agregar-compra").onclick = agregar;
  q("borrador-compra").onclick = () =>
    mensaje("Guardar borrador: pendiente de integración con el backend.");
  q("imprimir-compra").onclick = () => window.print();
  form.addEventListener("input", actualizarTipo);
  form.addEventListener("change", actualizarTipo);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (campos.tipo.value !== "Gasto" && !lineas.children.length) {
      mensaje("Agrega al menos un artículo.");
      return;
    }
    mensaje(
      "Operación preparada. Guardado pendiente de integración con el backend.",
    );
  });
  [
    "buscar-compra",
    "tipo-compra",
    "estado-compra",
    "compra-desde",
    "compra-hasta",
  ].forEach((id) => q(id).addEventListener("input", mostrar));
  mostrar();
}
