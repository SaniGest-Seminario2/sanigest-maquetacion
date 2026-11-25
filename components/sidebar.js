export const modules = [
  [
    "dashboard",
    "Dashboard",
    '<span class="sg-icon fa-solid fa-table-cells-large" aria-hidden="true"></span>',
  ],
  [
    "facturacion",
    "Facturación",
    '<span class="sg-icon fa-solid fa-receipt" aria-hidden="true"></span>',
  ],
  [
    "caja",
    "Caja y cobros",
    '<span class="sg-icon fa-solid fa-wallet" aria-hidden="true"></span>',
  ],
  [
    "empresas",
    "Empresa y equipo",
    '<span class="sg-icon fa-solid fa-building" aria-hidden="true"></span>',
  ],
  [
    "clientes",
    "Clientes",
    '<span class="sg-icon fa-solid fa-users" aria-hidden="true"></span>',
  ],
  [
    "proveedores",
    "Proveedores",
    '<span class="sg-icon fa-solid fa-truck" aria-hidden="true"></span>',
  ],
  [
    "productos",
    "Productos y servicios",
    '<span class="sg-icon fa-solid fa-box" aria-hidden="true"></span>',
  ],
  [
    "ventas",
    "Ventas",
    '<span class="sg-icon fa-solid fa-shopping-cart" aria-hidden="true"></span>',
  ],
  [
    "compras",
    "Compras y gastos",
    '<span class="sg-icon fa-solid fa-bag-shopping" aria-hidden="true"></span>',
  ],
  [
    "cobrar",
    "Cuentas por cobrar",
    '<span class="sg-icon fa-solid fa-arrow-down" aria-hidden="true"></span>',
  ],
  [
    "pagar",
    "Cuentas por pagar",
    '<span class="sg-icon fa-solid fa-arrow-up" aria-hidden="true"></span>',
  ],
  [
    "movimientos",
    "Ingresos y egresos",
    '<span class="sg-icon fa-solid fa-right-left" aria-hidden="true"></span>',
  ],
  [
    "reportes",
    "Reportes financieros",
    '<span class="sg-icon fa-solid fa-chart-line" aria-hidden="true"></span>',
  ],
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
