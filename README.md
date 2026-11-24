# sanigest-frontend

Frontend de SaniGest - Plataforma de gestión administrativa y financiera

# SaniGest — Frontend

Interfaz de demostración para SANISA Administración & Consultoría.

## Tecnologías

HTML, CSS y JavaScript nativo (módulos ES y Web Components). Sin framework.

## Ejecutar en Linux Mint

Desde la carpeta del proyecto:

```bash
python3 -m http.server 5500
```

Abrir http://localhost:5500 en el navegador. No abrir `index.html` con `file://`.

## Organización

- `index.html`: entrada principal.
- `main.js`: navegación y eventos generales.
- `components/`: menú, encabezado y tabla/formulario reutilizable.
- `pages/`: cada módulo tiene su archivo independiente.
- `data/ejemplos.js`: datos ficticios de visualización.
- `styles/main.css`: estilos y variables.
- `services/api.js`: punto de partida para futura integración.

## Estado

La navegación, búsqueda, filtros y apertura/cierre de formularios son funciones de interfaz. **No se crean, editan ni eliminan registros reales.** Los botones de guardar indican que falta la integración con el backend. Dashboard y reportes contienen cifras ficticias, no cálculos financieros reales.

## Integración futura

Acordar con el equipo backend: rutas del API Gateway, formato de datos, autenticación, autorización por empresa, paginación, validación y manejo de errores. No almacenar contraseñas ni datos financieros sensibles en localStorage.
