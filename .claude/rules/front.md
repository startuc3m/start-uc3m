---
paths:
  - "src/**"
---

# Front (Astro + React)

- El aspecto de referencia es el prototipo de `src/panel/demo/`: tipografías, colores y componentes salen de ahí. No se introducen estilos ni librerías de componentes nuevas sin un ADR.
- Las pantallas piden datos a través de una única capa de acceso; no se llama a Supabase desde un componente suelto.
- Toda pantalla resuelve cuatro estados: cargando, vacío, error y con datos.
- Mínimos de accesibilidad: contraste 4,5:1, objetivos táctiles de 44 px, foco visible y nombre accesible en los botones de solo icono.
- Ocultar un botón no es un permiso: lo que un rol no puede hacer se impide en la base de datos.
