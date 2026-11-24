// Datos ficticios para visualizar las pantallas. No son registros reales.
export const datosEjemplo = {
  facturacion: {
    columns: ["Número", "Cliente", "Emisión", "Total", "Estado"],
    rows: [
      [
        "FAC-2025-0087",
        "Sarai Rodríguez",
        "18 jun 2025",
        "RD$ 84,500.00",
        "Emitida",
      ],
      [
        "FAC-2025-0084",
        "Joan Manuel Vásquez",
        "03 jun 2025",
        "RD$ 52,750.00",
        "Parcialmente pagada",
      ],
      [
        "FAC-2025-0081",
        "Ángel Manuel Francis Santana",
        "01 jun 2025",
        "RD$ 38,350.00",
        "Pagada",
      ],
    ],
  },
  empresas: {
    columns: ["Usuario", "Correo", "Rol", "Estado"],
    rows: [
      ["Ana Martínez", "ana@caribesolutions.do", "Administrador", "Activo"],
      ["Carlos Núñez", "carlos@caribesolutions.do", "Encargado", "Activo"],
      ["Sofía Reyes", "sofia@caribesolutions.do", "Encargado", "Activo"],
    ],
  },
  clientes: {
    columns: ["Cliente", "Teléfono", "Correo", "Balance pendiente", "Estado"],
    rows: [
      [
        "Sarai Rodríguez",
        "(809) 555-0182",
        "sarai@example.com",
        "RD$ 84,500.00",
        "Activo",
      ],
      [
        "Joan Manuel Vásquez",
        "(829) 555-0147",
        "joan@example.com",
        "RD$ 32,750.00",
        "Activo",
      ],
      [
        "Ángel Manuel Francis Santana",
        "(849) 555-0129",
        "angel@example.com",
        "RD$ 0.00",
        "Activo",
      ],
    ],
  },
  proveedores: {
    columns: ["Proveedor", "Contacto", "Teléfono", "Balance pendiente"],
    rows: [
      [
        "OfiCentro Dominicana",
        "Laura Méndez",
        "(809) 555-0118",
        "RD$ 21,450.00",
      ],
      [
        "Servicios Técnicos del Este",
        "Rafael Gil",
        "(829) 555-0168",
        "RD$ 46,800.00",
      ],
      [
        "Comercial La Duarte",
        "María Santos",
        "(849) 555-0133",
        "RD$ 12,200.00",
      ],
    ],
  },
  productos: {
    columns: ["Nombre", "Tipo", "Precio", "Estado"],
    rows: [
      ["Consultoría administrativa", "Servicio", "RD$ 18,500.00", "Activo"],
      ["Implementación de procesos", "Servicio", "RD$ 32,000.00", "Activo"],
      ["Licencia SaniGest mensual", "Servicio", "RD$ 3,250.00", "Activo"],
      ["Papel bond A4", "Producto", "RD$ 350.00", "Activo"],
      ["Cartucho de tinta", "Producto", "RD$ 1,250.00", "Activo"],
      ["Computadora portátil", "Producto", "RD$ 42,000.00", "Activo"],
    ],
  },
  ventas: {
    columns: ["Operación", "Cliente", "Fecha", "Monto", "Estado"],
    rows: [
      [
        "V-2025-0048",
        "Sarai Rodríguez",
        "18 jun 2025",
        "RD$ 54,870.00",
        "Completada",
      ],
      [
        "V-2025-0047",
        "Joan Manuel Vásquez",
        "16 jun 2025",
        "RD$ 21,240.00",
        "Pendiente",
      ],
    ],
  },
  compras: {
    columns: ["Concepto", "Proveedor", "Fecha", "Categoría", "Monto", "Estado"],
    rows: [
      [
        "Equipos de oficina",
        "OfiCentro Dominicana",
        "17 jun 2025",
        "Suministros",
        "RD$ 21,450.00",
        "Pagado",
      ],
      [
        "Mantenimiento de equipos",
        "Servicios Técnicos del Este",
        "14 jun 2025",
        "Mantenimiento",
        "RD$ 46,800.00",
        "Pendiente",
      ],
    ],
  },
  cobrar: {
    columns: [
      "Cliente",
      "Documento",
      "Vencimiento",
      "Monto original",
      "Saldo",
      "Estado",
    ],
    rows: [
      [
        "Sarai Rodríguez",
        "FAC-2025-0087",
        "28 jun 2025",
        "RD$ 84,500.00",
        "RD$ 84,500.00",
        "Pendiente",
      ],
      [
        "Joan Manuel Vásquez",
        "FAC-2025-0084",
        "18 jun 2025",
        "RD$ 52,750.00",
        "RD$ 32,750.00",
        "Parcial",
      ],
    ],
  },
  pagar: {
    columns: [
      "Proveedor",
      "Concepto",
      "Vencimiento",
      "Monto original",
      "Saldo",
      "Estado",
    ],
    rows: [
      [
        "OfiCentro Dominicana",
        "Equipos de oficina",
        "30 jun 2025",
        "RD$ 21,450.00",
        "RD$ 21,450.00",
        "Pendiente",
      ],
      [
        "Servicios Técnicos del Este",
        "Soporte trimestral",
        "22 jun 2025",
        "RD$ 46,800.00",
        "RD$ 31,800.00",
        "Parcial",
      ],
    ],
  },
  movimientos: {
    columns: ["Fecha", "Descripción", "Categoría", "Tipo", "Importe"],
    rows: [
      [
        "18 jun 2025",
        "Venta Sarai Rodríguez",
        "Ventas",
        "Ingreso",
        "+ RD$ 54,870.00",
      ],
      [
        "17 jun 2025",
        "Compra equipos oficina",
        "Suministros",
        "Egreso",
        "− RD$ 21,450.00",
      ],
    ],
  },
  reportes: {
    columns: ["Indicador", "Valor"],
    rows: [
      ["Ingresos", "RD$ 485,240.00"],
      ["Gastos", "RD$ 192,680.00"],
      ["Flujo neto", "RD$ 292,560.00"],
      ["Cuentas por cobrar", "RD$ 136,150.00"],
      ["Cuentas por pagar", "RD$ 65,450.00"],
    ],
  },
};
