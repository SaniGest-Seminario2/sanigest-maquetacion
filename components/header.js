import { empresa } from "../data/empresa.js";
import { modules } from "./sidebar.js";
class SaniHeader extends HTMLElement {
  connectedCallback() {
    this.render();
    document.addEventListener("sanigest:empresa", () => this.render());
    window.addEventListener("hashchange", () => this.render());
  }
  render() {
    const id = location.hash.slice(1) || "dashboard";
    const label = modules.find((m) => m[0] === id)?.[1] || "Dashboard";
    this.innerHTML = `<header class="topbar"><div class="current"><small>MÓDULO ACTUAL</small><strong>${label}</strong></div><div class="top-actions"><label class="company"><small>EMPRESA</small><select aria-label="Empresa"><option></option></select></label><button class="icon-button" aria-label="Notificaciones" title="Notificaciones">♧<i></i></button><a class="user" href="#perfil"><span class="avatar">AM</span><span><strong>Ana Martínez</strong><small>Administradora</small></span></a></div></header>`;
    this.querySelector("select option").textContent = empresa.nombre;
  }
}
customElements.define("sani-header", SaniHeader);
