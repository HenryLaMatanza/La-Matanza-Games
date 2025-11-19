# La Matanza Games

**Tienda online gamer premium con catálogo amplio, filtros avanzados y ruleta de descuentos.**

## Estructura de archivos

- `index.html`: estructura principal, filtros, ruleta y sección de catálogo.
- `style.css`: diseño gamer, neón y responsivo.
- `script.js`: array modular de juegos, lógica de filtros, ruleta de descuento aplicada globalmente.
- `README.md`: guía de uso, mantenimiento y ampliación.

## Catálogo

Añade juegos fácilmente editando el array `games` en `script.js`:

```js
{ 
  nombre: "Cyberpunk 2077", 
  plataforma: "PC", 
  genero: "Aventura", 
  precio: 39.99, 
  imagen: "https://...", 
  top: true, 
  new: false 
}
```

## Filtros avanzados

- Selecciona plataforma, género y rango de precio.
- Combinación de filtros dinámica y búsqueda en tiempo real.
- Los resultados se actualizan instantáneamente, sin recargar.

## Ruleta de descuentos

- Gira la ruleta una vez cada 24h (usuario, localStorage).
- El descuento se aplica a todos los juegos y se muestra en los precios, con el precio original tachado.
- Animación casino gamer, sonido y efecto visual.

## Mantenimiento y ampliación

- Añade juegos/editando el array, muy sencillo.
- El diseño y los módulos permiten integración futura de carrito, pasarela de pago, favoritos, descripciones ampliadas, etc.

## Despliegue en GitHub Pages

- Sube los archivos al repositorio y activa GitHub Pages.
- Se adapta a todas las resoluciones y dispositivos.

## Licencia

MIT.