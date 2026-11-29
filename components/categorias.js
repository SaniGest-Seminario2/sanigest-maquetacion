// Catálogos temporales de demostración; se sustituirán por la API.
const descripciones = {};
const grupos = {
  Producto: [
    "Materiales de oficina",
    "Tecnología",
    "Mercancías",
    "Alimentos y bebidas",
    "Otros",
  ],
  Servicio: [
    "Consultoría",
    "Mantenimiento",
    "Servicios profesionales",
    "Otros",
  ],
  proveedor: [
    "Materiales y suministros",
    "Equipos tecnológicos",
    "Mercancías",
    "Alimentos y bebidas",
    "Mantenimiento",
    "Servicios profesionales",
    "Otros",
  ],
};
export function iniciarCategorias(
  selector,
  dialogo,
  obtenerGrupo,
  boton,
  renombrar = () => {},
) {
  const formulario = dialogo.querySelector("form");
  const nombre = formulario.elements.nombre;
  const lista = dialogo.querySelector(".lista-categorias");
  const aviso = dialogo.querySelector(".aviso-categoria");
  let editando = null;
  function cargar(valor = selector.value) {
    selector.replaceChildren(
      new Option("Seleccionar categoría", ""),
      ...grupos[obtenerGrupo()].map((n) => new Option(n, n)),
    );
    selector.value = valor;
  }
  function mostrar() {
    lista.replaceChildren();
    grupos[obtenerGrupo()].forEach((n) => {
      const fila = document.createElement("div");
      fila.className = "categoria-fila";
      const texto = document.createElement("span");
      texto.textContent = n;
      const editar = document.createElement("button");
      editar.type = "button";
      editar.className = "btn-secondary";
      editar.textContent = "Editar";
      editar.onclick = () => {
        editando = n;
        nombre.value = n;
        formulario.elements.descripcion.value =
          descripciones[obtenerGrupo() + ":" + n] || "";
        nombre.focus();
      };
      fila.append(texto, editar);
      lista.append(fila);
    });
  }
  boton.addEventListener("click", () => {
    editando = null;
    formulario.reset();
    aviso.textContent = "";
    mostrar();
    dialogo.showModal();
  });
  formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = nombre.value.trim();
    const grupo = grupos[obtenerGrupo()];
    if (
      !n ||
      grupo.some((x) => x !== editando && x.toLowerCase() === n.toLowerCase())
    ) {
      aviso.textContent = "Introduce un nombre único.";
      return;
    }
    if (editando) {
      grupo[grupo.indexOf(editando)] = n;
      renombrar(editando, n);
    } else grupo.push(n);
    descripciones[obtenerGrupo() + ":" + n] =
      formulario.elements.descripcion.value;
    cargar(n);
    dialogo.close();
  });
  dialogo.querySelector("[data-cerrar]").onclick = () => dialogo.close();
  return cargar;
}
