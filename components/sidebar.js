export const modules = [
  ["dashboard", "Dashboard", "▦"],
  ["facturacion", "Facturación", "▤"],
  ["caja", "Caja y cobros", "▣"],
  ["empresas", "Empresas y usuarios", "♙"],
  ["clientes", "Clientes", "♧"],
  ["proveedores", "Proveedores", "♧"],
  ["productos", "Productos y servicios", "⬡"],
  ["ventas", "Ventas", "🛒"],
  ["compras", "Compras y gastos", "▣"],
  ["cobrar", "Cuentas por cobrar", "↓"],
  ["pagar", "Cuentas por pagar", "↑"],
  ["movimientos", "Ingresos y egresos", "⇄"],
  ["reportes", "Reportes financieros", "⌁"],
];
class SaniSidebar extends HTMLElement {
  connectedCallback() {
    this.render();
    window.addEventListener("hashchange", () => this.render());
  }
  render() {
    const current = location.hash.slice(1) || "dashboard";
    this.innerHTML = `<aside class="sidebar"><a class="brand" href="#dashboard"><span class="brand-icon">S</span><span><strong>SaniGest</strong><small>POR SANISA</small></span></a><nav aria-label="Módulos">${modules.map(([id, label, icon]) => `<a href="#${id}" class="nav-link ${current === id ? "active" : ""}" ${current === id ? 'aria-current="page"' : ""}><span class="nav-icon">${icon}</span>${label}</a>`).join("")}</nav><div class="sidebar-footer"><span class="avatar small">SA</span><span><strong>SANISA</strong><small>Administración & Consultoría</small></span></div></aside>`;
  }
}
customElements.define("sani-sidebar", SaniSidebar);
