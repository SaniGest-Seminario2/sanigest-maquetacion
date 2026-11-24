import { dinero, indicadores, fila } from "./ventas.js";

const categorias = {
  Ingreso: [
    "Aportación de socios",
    "Préstamo recibido",
    "Intereses bancarios",
    "Otros ingresos",
  ],
  Egreso: [
    "Retiro de socios",
    "Amortización de préstamo",
    "Comisiones bancarias",
    "Otros egresos",
  ],
};

export function iniciarMovimientos(datos) {
  const q = (id) => document.getElementById(id);
  const registros = (datos.movimientos?.rows || []).map((r, i) => {
    const [dia, mes, anio] = r[0].split(" ");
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
    return {
      id: `MOV-${String(i + 1).padStart(4, "0")}`,
      fecha: `${anio}-${String(meses.indexOf(mes) + 1).padStart(2, "0")}-${dia.padStart(2, "0")}`,
      concepto: r[1],
      categoria: r[2],
      tipo: r[3],
      importe: Number(r[4].replace(/[^0-9.]/g, "")),
      origen: r[3] === "Ingreso" ? "Caja y cobros" : "Cuentas por pagar",
      medio: "No especificado",
      cuenta: "No especificada",
    };
  });
  let visibles = [];
  const formulario = q("form-movimiento");
  const campos = formulario.elements;
  const modal = q("modal-movimiento");
  function actualizarCategorias() {
    const select = q("mov-categoria");
    const anterior = select.value;
    select.replaceChildren(new Option("Todas las categorías", ""));
    [...new Set(registros.map((r) => r.categoria))]
      .filter(Boolean)
      .forEach((c) => select.add(new Option(c, c)));
    select.value = anterior;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
  }
  function mostrar() {
    const desde = q("mov-desde").value,
      hasta = q("mov-hasta").value;
    visibles = registros.filter(
      (r) =>
        (!desde || r.fecha >= desde) &&
        (!hasta || r.fecha <= hasta) &&
        (!q("mov-tipo").value || r.tipo === q("mov-tipo").value) &&
        (!q("mov-origen").value || r.origen === q("mov-origen").value) &&
        (!q("mov-medio").value || r.medio === q("mov-medio").value) &&
        (!q("mov-categoria").value ||
          r.categoria === q("mov-categoria").value) &&
        `${r.id} ${r.concepto} ${r.referencia || ""}`
          .toLowerCase()
          .includes(q("mov-buscar").value.toLowerCase()),
    );
    const sumar = (lista, tipo) =>
      lista.filter((r) => r.tipo === tipo).reduce((s, r) => s + r.importe, 0);
    const ingresos = sumar(visibles, "Ingreso"),
      egresos = sumar(visibles, "Egreso");
    indicadores(q("indicadores-movimientos"), [
      ["Entradas", dinero(ingresos)],
      ["Salidas", dinero(egresos)],
      ["Flujo neto", dinero(ingresos - egresos)],
      ["Saldo inicial", "Sin datos"],
      ["Saldo final", "Sin datos"],
      ["Movimientos", visibles.length],
    ]);
    const tabla = q("filas-movimientos");
    tabla.replaceChildren();
    visibles.forEach((r) =>
      fila(
        tabla,
        [
          r.id,
          r.fecha,
          r.concepto,
          r.categoria,
          r.origen,
          r.medio,
          (r.tipo === "Ingreso" ? "+ " : r.tipo === "Egreso" ? "− " : "") +
            dinero(r.importe),
        ],
        () => detalle(r),
        "Ver detalle",
      ),
    );
    if (!visibles.length) {
      const celda = tabla.insertRow().insertCell();
      celda.colSpan = 8;
      celda.textContent = "No hay movimientos para mostrar.";
    }
    q("cantidad-movimientos").textContent = visibles.length;
    const fechas = [...new Set(visibles.map((r) => r.fecha))].sort();
    const series = fechas.flatMap((fecha) =>
      ["Ingreso", "Egreso"].map((tipo) => ({
        etiqueta: `${fecha} · ${tipo}`,
        valor: sumar(
          visibles.filter((r) => r.fecha === fecha),
          tipo,
        ),
        tipo,
      })),
    );
    barras(q("grafico-movimientos"), series);
    const gastos = visibles.filter((r) => r.tipo === "Egreso");
    barras(
      q("grafico-egresos"),
      [...new Set(gastos.map((r) => r.categoria))].map((c) => ({
        etiqueta: c,
        valor: sumar(
          gastos.filter((r) => r.categoria === c),
          "Egreso",
        ),
        tipo: "Egreso",
      })),
    );
  }
  function barras(panel, series) {
    panel.replaceChildren();
    const max = Math.max(1, ...series.map((s) => s.valor));
    if (!series.length) panel.textContent = "Sin datos para el período.";
    series.forEach((s) => {
      const bloque = document.createElement("div");
      bloque.className = "mov-barra";
      const texto = document.createElement("span");
      texto.textContent = `${s.etiqueta}: ${dinero(s.valor)}`;
      const barra = document.createElement("div");
      barra.className = "mov-pista";
      const relleno = document.createElement("div");
      relleno.className = s.tipo === "Ingreso" ? "mov-entrada" : "mov-salida";
      relleno.style.width = `${(s.valor / max) * 100}%`;
      barra.append(relleno);
      bloque.append(texto, barra);
      panel.append(bloque);
    });
  }
  function detalle(r) {
    const lista = q("datos-movimiento");
    lista.replaceChildren();
    Object.entries({
      Referencia: r.id,
      Fecha: r.fecha,
      Concepto: r.concepto,
      Tipo: r.tipo,
      Categoría: r.categoria,
      Origen: r.origen,
      Medio: r.medio,
      Cuenta: r.cuenta,
      Destino: r.destino,
      Importe: dinero(r.importe),
      Entidad: r.persona,
      Comprobante: r.referencia,
      Documento: r.documento,
      Observaciones: r.observaciones,
      Estado: "Demostración",
    }).forEach(([k, v]) => {
      const dt = document.createElement("dt"),
        dd = document.createElement("dd");
      dt.textContent = k;
      dd.textContent = v || "—";
      lista.append(dt, dd);
    });
    const enlace = q("origen-movimiento");
    enlace.hidden = r.origen === "Manual";
    enlace.href = r.origen === "Caja y cobros" ? "#caja" : "#pagar";
    enlace.onclick = () => q("detalle-movimiento").close();
    q("detalle-movimiento").showModal();
  }
  function adaptar() {
    const tipo = campos.tipo.value,
      transferencia = tipo === "Transferencia interna";
    q("grupo-categoria").hidden = transferencia;
    campos.categoria.disabled = transferencia;
    campos.categoria.replaceChildren(
      ...(categorias[tipo] || []).map((c) => new Option(c, c)),
    );
    q("grupo-destino").hidden = !transferencia;
    campos.destino.disabled = !transferencia;
    campos.destino.required = transferencia;
    q("grupo-medio").hidden = transferencia;
    campos.medio.disabled = transferencia;
    q("grupo-persona").hidden = transferencia;
    campos.persona.disabled = transferencia;
    q("etiqueta-cuenta").textContent =
      tipo === "Ingreso" ? "Cuenta de destino" : "Cuenta de origen";
    resumen();
  }
  function resumen() {
    q("resumen-movimiento").textContent =
      `Importe: ${dinero(Number(campos.importe.value) || 0)}${campos.tipo.value === "Transferencia interna" ? " · Sin efecto en el flujo neto" : ""}`;
  }
  q("nuevo-movimiento").onclick = () => {
    formulario.reset();
    campos.destino.setCustomValidity("");
    const hoy = new Date();
    campos.fecha.value = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
    adaptar();
    modal.showModal();
  };
  q("cerrar-movimiento").onclick = q("cancelar-movimiento").onclick = () =>
    modal.close();
  q("cerrar-detalle-mov").onclick = () => q("detalle-movimiento").close();
  q("imprimir-movimiento").onclick = () => window.print();
  campos.tipo.onchange = adaptar;
  campos.importe.oninput = resumen;
  formulario.onsubmit = (e) => {
    e.preventDefault();
    if (
      campos.tipo.value === "Transferencia interna" &&
      campos.cuenta.value === campos.destino.value
    ) {
      campos.destino.setCustomValidity("Selecciona una cuenta diferente.");
      campos.destino.reportValidity();
      return;
    }
    const r = Object.fromEntries(new FormData(formulario));
    r.importe = Number(r.importe);
    r.documento = campos.documento.files[0]?.name || "";
    r.id = `MOV-${String(registros.length + 1).padStart(4, "0")}`;
    r.origen = "Manual";
    r.categoria = r.categoria || "Transferencia interna";
    r.medio = r.medio || "Transferencia bancaria";
    registros.push(r);
    modal.close();
    actualizarCategorias();
    mostrar();
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", {
        detail:
          "Movimiento de demostración registrado. No se guardará permanentemente.",
      }),
    );
  };
  campos.destino.onchange = campos.cuenta.onchange = () =>
    campos.destino.setCustomValidity("");
  [
    "mov-buscar",
    "mov-desde",
    "mov-hasta",
    "mov-tipo",
    "mov-origen",
    "mov-medio",
    "mov-categoria",
  ].forEach((id) => q(id).addEventListener("input", mostrar));
  q("exportar-movimientos").onclick = () => {
    const escapar = (v) =>
      '"' +
      String(v ?? "")
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const csv = [
      [
        "Referencia",
        "Fecha",
        "Concepto",
        "Categoría",
        "Tipo",
        "Origen",
        "Medio",
        "Importe",
      ],
      ...visibles.map((r) => [
        r.id,
        r.fecha,
        r.concepto,
        r.categoria,
        r.tipo,
        r.origen,
        r.medio,
        r.importe,
      ]),
    ]
      .map((r) => r.map(escapar).join(";"))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "movimientos.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  actualizarCategorias();
  mostrar();
}
