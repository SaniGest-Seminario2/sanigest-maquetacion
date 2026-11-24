import { obtenerFacturas, dinero, indicadores, fila } from "./ventas.js";
export function iniciarCaja(datos) {
  const q = (id) => document.getElementById(id);
  const facturas = obtenerFacturas(datos);
  let abierta = false,
    inicial = 0,
    historial = [],
    seleccion = null;
  const centavos = (n) => Math.round(Number(n) * 100) || 0;
  function resumen() {
    const total = historial.reduce((s, r) => s + r.aplicado, 0);
    const efectivo = historial.reduce((s, r) => s + r.efectivo - r.cambio, 0);
    return { total, efectivo };
  }
  function mostrar() {
    const r = resumen();
    q("estado-caja").textContent =
      `Caja ${abierta ? "abierta" : "cerrada"} · demostración`;
    q("turno-caja").textContent = abierta ? "Arqueo y cierre" : "Abrir caja";
    indicadores(q("indicadores-caja"), [
      ["Cobros del turno", dinero(r.total / 100)],
      ["Facturas pendientes", facturas.filter((f) => f.saldo > 0).length],
      ["Efectivo neto", dinero(r.efectivo / 100)],
      ["Otros medios", dinero((r.total - r.efectivo) / 100)],
    ]);
    const tabla = q("filas-caja");
    tabla.replaceChildren();
    facturas
      .filter(
        (f) =>
          f.saldo > 0 &&
          (f.id + " " + f.cliente)
            .toLowerCase()
            .includes(q("buscar-cobro").value.toLowerCase()),
      )
      .forEach((f) =>
        fila(
          tabla,
          [f.id, f.cliente, dinero(f.total), dinero(f.saldo)],
          () => {
            if (!abierta) {
              alert("Abre la caja primero.");
              return;
            }
            seleccion = f;
            q("editor-cobro").hidden = false;
            q("recibo-caja").hidden = true;
            q("factura-cobro").textContent =
              `${f.id} · ${f.cliente} · Saldo: ${dinero(f.saldo)}`;
            q("medios-pago").replaceChildren();
            q("notas-cobro").value = "";
            agregar();
          },
          "Cobrar",
        ),
      );
    if (!tabla.rows.length) fila(tabla, ["Sin facturas pendientes"]);
  }
  function agregar() {
    const nodo = q("plantilla-pago").content.cloneNode(true);
    q("medios-pago").append(nodo);
    calcular();
  }
  function calcular() {
    const pagos = [...q("medios-pago").children].map((d) => ({
      metodo: d.querySelector(".metodo").value,
      monto: centavos(d.querySelector(".monto").value),
      referencia: d.querySelector(".numero-referencia").value,
    }));
    const recibido = pagos.reduce((s, p) => s + p.monto, 0);
    const efectivo = pagos
      .filter((p) => p.metodo === "Efectivo")
      .reduce((s, p) => s + p.monto, 0);
    const saldo = centavos(seleccion?.saldo || 0);
    const cambio = Math.max(0, recibido - saldo);
    const aplicado = Math.min(recibido, saldo);
    const valido =
      pagos.length > 0 &&
      pagos.every(
        (p) => p.monto > 0 && (p.metodo === "Efectivo" || p.referencia.trim()),
      ) &&
      cambio <= efectivo &&
      recibido > 0 &&
      abierta;
    indicadores(q("totales-cobro"), [
      ["Recibido", dinero(recibido / 100)],
      ["Aplicado", dinero(aplicado / 100)],
      ["Cambio", dinero(cambio / 100)],
      ["Nuevo saldo", dinero((saldo - aplicado) / 100)],
    ]);
    q("error-cobro").textContent =
      cambio > efectivo
        ? "El excedente no puede superar el efectivo recibido."
        : "";
    q("confirmar-cobro").disabled = !valido;
    return { pagos, efectivo, cambio, aplicado, valido };
  }
  q("buscar-cobro").oninput = mostrar;
  q("agregar-pago").onclick = agregar;
  q("medios-pago").oninput = (e) => {
    const d = e.target.closest(".factura-articulo");
    const ref = d.querySelector(".referencia");
    ref.hidden = d.querySelector(".metodo").value === "Efectivo";
    d.querySelector(".numero-referencia").required = !ref.hidden;
    calcular();
  };
  q("medios-pago").onclick = (e) => {
    if (e.target.matches(".quitar-pago")) {
      e.target.closest(".factura-articulo").remove();
      calcular();
    }
  };
  q("cancelar-cobro").onclick = () => (q("editor-cobro").hidden = true);
  q("turno-caja").onclick = () => {
    q("panel-turno").hidden = false;
    q("titulo-turno").textContent = abierta
      ? "Arqueo y cierre de caja"
      : "Apertura de caja";
    q("resumen-turno").textContent = abierta
      ? `Efectivo esperado: ${dinero((inicial + resumen().efectivo) / 100)}. Introduce el efectivo contado.`
      : "Introduce el fondo inicial del turno.";
    q("efectivo-turno").value = "";
  };
  q("cancelar-turno").onclick = () => (q("panel-turno").hidden = true);
  q("form-turno").onsubmit = (e) => {
    e.preventDefault();
    const contado = centavos(q("efectivo-turno").value);
    if (abierta) {
      alert(
        "Diferencia de arqueo: " +
          dinero((contado - inicial - resumen().efectivo) / 100),
      );
      abierta = false;
      q("editor-cobro").hidden = true;
    } else {
      inicial = contado;
      historial = [];
      q("historial-caja").replaceChildren();
      abierta = true;
    }
    q("panel-turno").hidden = true;
    mostrar();
  };
  q("form-cobro").onsubmit = (e) => {
    e.preventDefault();
    const r = calcular();
    if (!r.valido) return;
    seleccion.saldo = (centavos(seleccion.saldo) - r.aplicado) / 100;
    historial.push(r);
    const texto = `REC-DEMO-${historial.length} · ${seleccion.id} · ${seleccion.cliente}\n${r.pagos.map((p) => p.metodo + ": " + dinero(p.monto / 100)).join("\n")}\nAplicado: ${dinero(r.aplicado / 100)} · Cambio: ${dinero(r.cambio / 100)} · Saldo: ${dinero(seleccion.saldo)}`;
    q("detalle-recibo").textContent = texto;
    q("recibo-caja").hidden = false;
    const p = document.createElement("p");
    p.textContent = texto;
    q("historial-caja").append(p);
    q("editor-cobro").hidden = true;
    mostrar();
  };
  q("imprimir-recibo").onclick = () => window.print();
  mostrar();
}
