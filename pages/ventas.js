export const dinero = (n) =>
  new Intl.NumberFormat("es-DO", { style: "currency", currency: "DOP" }).format(
    n,
  );
const monto = (texto) => Number(String(texto).replace(/[^0-9.]/g, "")) || 0;
export function obtenerFacturas(datos) {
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
  return (datos.facturacion?.rows || []).map((f) => {
    const [dia, mes, anio] = f[2].split(" ");
    const total = monto(f[3]);
    const deuda = datos.cobrar?.rows?.find((c) => c[1] === f[0]);
    return {
      id: f[0],
      cliente: f[1],
      fecha: `${anio}-${String(meses.indexOf(mes) + 1).padStart(2, "0")}-${dia.padStart(2, "0")}`,
      total,
      saldo: f[4] === "Pagada" ? 0 : deuda ? monto(deuda[4]) : total,
      condicion: deuda ? "Crédito" : "Contado",
    };
  });
}
export function indicadores(elemento, datos) {
  elemento.replaceChildren();
  datos.forEach(([titulo, valor]) => {
    const div = document.createElement("div");
    const small = document.createElement("small");
    const strong = document.createElement("strong");
    small.textContent = titulo;
    strong.textContent = valor;
    div.append(small, strong);
    elemento.append(div);
  });
}
export function fila(tabla, valores, accion, texto) {
  const tr = tabla.insertRow();
  valores.forEach((v) => (tr.insertCell().textContent = v));
  if (accion) {
    const b = document.createElement("button");
    b.className = "btn-secondary";
    b.textContent = texto;
    b.onclick = accion;
    tr.insertCell().append(b);
  }
}
export function iniciarVentas(datos) {
  const facturas = obtenerFacturas(datos);
  const q = (id) => document.getElementById(id);
  function mostrar() {
    const buscar = q("buscar-venta").value.toLowerCase();
    const desde = q("venta-desde").value;
    const hasta = q("venta-hasta").value;
    const condicion = q("venta-condicion").value;
    const lista = facturas.filter(
      (f) =>
        (f.id + " " + f.cliente).toLowerCase().includes(buscar) &&
        (!desde || f.fecha >= desde) &&
        (!hasta || f.fecha <= hasta) &&
        (!condicion || f.condicion === condicion),
    );
    const sumar = (arr) => arr.reduce((s, f) => s + f.total, 0);
    const total = sumar(lista);
    indicadores(q("indicadores-ventas"), [
      ["Total vendido", dinero(total)],
      [
        "Contado",
        dinero(sumar(lista.filter((f) => f.condicion === "Contado"))),
      ],
      [
        "Crédito",
        dinero(sumar(lista.filter((f) => f.condicion === "Crédito"))),
      ],
      ["Operaciones", lista.length],
      ["Ticket promedio", dinero(lista.length ? total / lista.length : 0)],
      ["Saldo pendiente", dinero(lista.reduce((s, f) => s + f.saldo, 0))],
    ]);
    const tabla = q("filas-ventas");
    tabla.replaceChildren();
    q("detalle-venta").hidden = true;
    lista.forEach((f) =>
      fila(
        tabla,
        [
          f.id,
          f.cliente,
          f.fecha,
          f.condicion,
          dinero(f.total),
          f.saldo === 0
            ? "Pagada"
            : f.saldo === f.total
              ? "Pendiente"
              : "Parcial",
        ],
        () => {
          const d = q("detalle-venta");
          d.hidden = false;
          d.textContent = `${f.id} · ${f.cliente} | Total: ${dinero(f.total)} | Cobrado: ${dinero(f.total - f.saldo)} | Saldo: ${dinero(f.saldo)}`;
        },
        "Ver detalle",
      ),
    );
    if (!lista.length) fila(tabla, ["Sin ventas para mostrar"]);
  }
  ["buscar-venta", "venta-desde", "venta-hasta", "venta-condicion"].forEach(
    (id) => q(id).addEventListener("input", mostrar),
  );
  mostrar();
}
