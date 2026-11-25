// Datos temporales de demostración; sustituir por API.
export let empresa = {
  nombre: "Distribuidora La Económica",
  razon: "Distribuidora La Económica SRL",
  rnc: "131-XXXXX-X",
  tipo: "Persona jurídica",
  actividad: "Comercio",
  telefono: "809-555-0100",
  correo: "info@example.com",
  provincia: "La Altagracia",
  municipio: "Higüey",
  moneda: "DOP — Peso dominicano",
  direccion: "Higüey, La Altagracia",
};
export let configuracion = {
  idioma: "Español",
  zona: "America/Santo_Domingo",
  ejercicio: "Enero",
  fecha: "DD/MM/AAAA",
  decimales: 2,
  itbis: 18,
  modalidad: "Por configurar",
  comprobantes: "",
  apertura: "",
  caja: 0,
  chica: 0,
  banco: 0,
  tarjetas: 0,
  plazo: 30,
  almacen: "Almacén general",
  valoracion: "Por configurar",
  minimo: true,
  bloqueo: true,
  nombreFactura: "Distribuidora La Económica",
  pie: "Gracias por su compra.",
  cot: "COT-",
  rec: "REC-",
  logo: true,
  contacto: true,
};
export function actualizarEmpresa(datos) {
  Object.assign(empresa, datos);
  document.dispatchEvent(new Event("sanigest:empresa"));
}
