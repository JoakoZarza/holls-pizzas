# Holl's Pizzas: propuesta de sitio

Demo estática (no es el sitio oficial). Abrir `index.html`.

- Carta, precios y fotos: `app.js` e `img/`. Precios del 14/12/2026.
- `img/hero.webp` y `img/mascota.webp` son generadas con IA (Google Flow).
- `img/foto-*.webp`: fotos del Instagram de Holl's.
- Prueba: `node test.js`
- Carta y SEO: editar `PIZZAS` en `app.js` y correr `node build.js` (reescribe la carta y los datos para buscadores en `index.html`).
- Para salir con el dominio propio de Holl's: `node build.js https://dominio-de-holls/`. Quita el `noindex`, pone canonical y genera `robots.txt`, `sitemap.xml` y `llms.txt`.
