import { modules } from "./sidebar.js";
class SaniHeader extends HTMLElement {
  connectedCallback() {
    this.render();
    window.addEventListener("hashchange", () => this.render());
  }
  render() {
    const id = location.hash.slice(1) || "dashboard";
    const label = modules.find((m) => m[0] === id)?.[1] || "Dashboard";
    this.innerHTML = `<header class="topbar"><div class="current"><small>MÓDULO ACTUAL</small><strong>${label}</strong></div><div class="top-actions"><label class="company"><small>EMPRESA</small><select aria-label="Empresa"><option>Distribuidora La Económica</option></select></label><button class="icon-button" aria-label="Notificaciones" title="Notificaciones">♧<i></i></button><div class="user"><span class="avatar">AM</span><span><strong>Ana Martínez</strong><small>Administradora</small></span></div></div></header>`;
  }
}
customElements.define("sani-header", SaniHeader);
