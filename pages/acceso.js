import { empresa, configuracion, actualizarEmpresa } from "../data/empresa.js";
// Interacciones de demostración. No autentica ni transmite credenciales.
export function iniciarAcceso(contenido) {
  const aviso = () =>
    document.dispatchEvent(
      new CustomEvent("sanigest:mensaje", {
        detail: "Acción simulada. Sin conexión al backend.",
      }),
    );
  const pestaña = (id) => {
    contenido
      .querySelectorAll("[data-panel]")
      .forEach((p) => (p.hidden = p.dataset.panel !== id));
    contenido
      .querySelectorAll("[data-tab]")
      .forEach((b) =>
        b.setAttribute("aria-selected", String(b.dataset.tab === id)),
      );
  };
  const pintarEmpresa = () =>
    contenido
      .querySelectorAll("[data-empresa]")
      .forEach(
        (n) => (n.textContent = empresa[n.dataset.empresa] || "Sin datos"),
      );
  const completar = (f, datos) => {
    if (!f) return;
    for (const [k, v] of Object.entries(datos)) {
      const campo = f.elements.namedItem(k);
      if (campo) {
        if (campo.type === "checkbox") campo.checked = Boolean(v);
        else campo.value = v;
      }
    }
  };
  const leer = (f) =>
    Object.fromEntries(
      Array.from(f.elements)
        .filter((c) => c.name)
        .map((c) => [c.name, c.type === "checkbox" ? c.checked : c.value]),
    );
  const configForm = contenido.querySelector("[data-config-form]");
  const configTab = (id) => {
    contenido
      .querySelectorAll("[data-config-panel]")
      .forEach((p) => (p.hidden = p.dataset.configPanel !== id));
    contenido
      .querySelectorAll("[data-config-tab]")
      .forEach((b) =>
        b.setAttribute("aria-selected", String(b.dataset.configTab === id)),
      );
  };
  pintarEmpresa();
  completar(configForm, configuracion);
  configTab("0");
  pestaña("empresa");
  const usuarios = [
    null,
    ["Carlos Núñez", "carlos@example.com", "Cajero"],
    ["Sofía Reyes", "sofia@example.com", "Facturador"],
    ["Pedro Méndez", "pedro@example.com", "Encargado de compras"],
  ];
  contenido.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-toggle-password")) {
      const input = b.parentElement.querySelector("input");
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      b.setAttribute("aria-pressed", String(visible));
      b.setAttribute(
        "aria-label",
        visible ? "Ocultar contraseña" : "Mostrar contraseña",
      );
      return;
    }
    if (b.dataset.configTab !== undefined) configTab(b.dataset.configTab);
    if (b.dataset.tab) pestaña(b.dataset.tab);
    if (b.hasAttribute("data-cerrar")) b.closest("dialog").close();
    if (b.dataset.abrir) {
      if (b.dataset.abrir === "editar")
        completar(contenido.querySelector("#editar form"), empresa);
      b.closest("dialog")?.close();
      contenido.querySelector("#" + b.dataset.abrir)?.showModal();
    }
    if (b.dataset.usuario) {
      const [nombre, correo, rol] = usuarios[Number(b.dataset.usuario)];
      for (const [campo, valor] of Object.entries({ nombre, correo, rol }))
        contenido
          .querySelectorAll("[data-" + campo + "]")
          .forEach((n) => (n.textContent = valor));
      contenido.querySelector("#detalle").showModal();
    }
  };
  contenido.oninput = (e) => {
    if (!e.target.matches("[data-buscar]")) return;
    const zona = e.target.closest("[data-panel]") || contenido;
    zona
      .querySelectorAll("[data-registro]")
      .forEach(
        (r) =>
          (r.hidden = !r.textContent
            .toLowerCase()
            .includes(e.target.value.toLowerCase())),
      );
  };
  contenido.onsubmit = (e) => {
    const f = e.target;
    if (!f.matches("[data-destino]")) return;
    e.preventDefault();
    const claves = f.querySelectorAll("input[type=password]");
    if (
      claves.length >= 2 &&
      claves[claves.length - 1].value !== claves[claves.length - 2].value
    ) {
      claves[claves.length - 1].setCustomValidity(
        "Las contraseñas no coinciden",
      );
      claves[claves.length - 1].reportValidity();
      claves[claves.length - 1].oninput = () =>
        claves[claves.length - 1].setCustomValidity("");
      return;
    }
    if (claves.length >= 2 && claves[claves.length - 2].value.length < 8) {
      alert("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    const destino = f.dataset.destino;
    if (f.closest("#editar") || f.hasAttribute("data-registro-empresa")) {
      actualizarEmpresa(leer(f));
      pintarEmpresa();
    }
    if (f === configForm) {
      Object.assign(configuracion, leer(f));
      aviso();
      return;
    }
    f.reset();
    f.closest("dialog")?.close();
    if (contenido.querySelector('[data-panel="' + destino + '"]'))
      pestaña(destino);
    else location.hash = destino;
    aviso();
  };
}
