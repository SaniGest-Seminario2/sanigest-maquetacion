// Interacciones visuales. No guarda ni emite comprobantes fiscales.
export function iniciarFactura(datos = {}) {
  const editor = document.querySelector("#editor-factura");
  const listado = document.querySelector(".table-panel");
  const nuevo = document.querySelector("#abrir-formulario");
  const formulario = document.querySelector("#formulario-factura");
  const articulos = document.querySelector("#articulos-factura");
  const plantilla = document.querySelector("#plantilla-articulo");
  const clientes = (datos.clientes?.rows || []).filter(
    (fila) => fila[4] === "Activo",
  );
  const productos = (datos.productos?.rows || []).filter(
    (fila) => fila[3] === "Activo",
  );
  const moneda = (valor) =>
    "RD$ " +
    valor.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const redondear = (valor) => Math.round((valor + Number.EPSILON) * 100) / 100;

  clientes.forEach((cliente, indice) =>
    formulario.elements.cliente.add(new Option(cliente[0], String(indice))),
  );
  document.querySelector("#catalogo-aviso").textContent = productos.length
    ? "Catálogo de demostración. Verifica el impuesto aplicable a cada artículo."
    : "No hay productos disponibles. El catálogo se cargará desde el backend.";

  function calcularTotales() {
    let subtotal = 0,
      descuentos = 0,
      impuestos = 0;
    articulos.querySelectorAll(".factura-articulo").forEach((fila) => {
      const cantidad = Math.max(
        0,
        Number(fila.querySelector(".cantidad").value) || 0,
      );
      const precio = Math.max(
        0,
        Number(fila.querySelector(".precio").value) || 0,
      );
      const descuento = Math.min(
        100,
        Math.max(0, Number(fila.querySelector(".descuento").value) || 0),
      );
      const tasa = Number(fila.querySelector(".impuesto").value);
      const bruto = redondear(cantidad * precio);
      const rebaja = redondear((bruto * descuento) / 100);
      const base = redondear(bruto - rebaja);
      subtotal += bruto;
      descuentos += rebaja;
      impuestos += redondear((base * tasa) / 100);
      fila.querySelector(".importe-articulo").textContent = moneda(base);
    });
    document.querySelector("#subtotal-factura").textContent = moneda(subtotal);
    document.querySelector("#descuento-factura").textContent =
      moneda(descuentos);
    document.querySelector("#itbis-factura").textContent = moneda(impuestos);
    document.querySelector("#total-factura").textContent = moneda(
      subtotal - descuentos + impuestos,
    );
  }

  function agregarArticulo() {
    const fila = plantilla.content.firstElementChild.cloneNode(true);
    const selector = fila.querySelector(".producto-factura");
    productos.forEach((producto, indice) =>
      selector.add(new Option(producto[0], String(indice))),
    );
    selector.addEventListener("change", () => {
      const producto =
        selector.value === "" ? null : productos[Number(selector.value)];
      fila.querySelector(".precio").value = producto
        ? Number(producto[2].replace(/[^0-9.]/g, ""))
        : 0;
      calcularTotales();
    });
    fila.querySelector(".quitar-articulo").addEventListener("click", () => {
      fila.remove();
      calcularTotales();
    });
    articulos.append(fila);
    calcularTotales();
  }

  function actualizarVencimiento() {
    const credito = formulario.elements.condicion.value === "Crédito";
    formulario.elements.vencimiento.required = credito;
    formulario.elements.vencimiento.disabled = !credito;
    formulario.elements.vencimiento.min = formulario.elements.emision.value;
    if (!credito) formulario.elements.vencimiento.value = "";
  }
  nuevo.addEventListener("click", () => {
    formulario.reset();
    const hoy = new Date();
    formulario.elements.emision.value = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
    actualizarVencimiento();
    articulos.replaceChildren();
    agregarArticulo();
    listado.hidden = true;
    nuevo.hidden = true;
    editor.hidden = false;
    formulario.elements.cliente.focus();
  });
  document.querySelector("#cancelar-factura").addEventListener("click", () => {
    editor.hidden = true;
    listado.hidden = false;
    nuevo.hidden = false;
    nuevo.focus();
  });
  document
    .querySelector("#agregar-articulo")
    .addEventListener("click", agregarArticulo);
  articulos.addEventListener("input", calcularTotales);
  articulos.addEventListener("change", calcularTotales);
  formulario.elements.condicion.addEventListener(
    "change",
    actualizarVencimiento,
  );
  formulario.elements.emision.addEventListener("change", actualizarVencimiento);
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const mensaje = articulos.children.length
      ? "Guardado pendiente de integración con el backend. No se ha emitido ninguna factura."
      : "Agrega al menos un artículo.";
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", { detail: mensaje }),
    );
  });
}
