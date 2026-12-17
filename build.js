// node build.js                      -> actualiza index.html (carta + SEO) en modo demo (noindex)
// node build.js https://hollspizzas.com/ -> deja el sitio listo para salir: indexable, canonical,
//                                       robots.txt, sitemap.xml y llms.txt con ese dominio
const fs = require('node:fs');
const { PIZZAS, CIERRE, fila, plata } = require('./app.js');

const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const entre = (html, marca, nuevo) =>
  html.replace(new RegExp(`(<!-- ${marca}:inicio -->)[\\s\\S]*?(<!-- ${marca}:fin -->)`), (_, a, b) => a + nuevo + b);

const NOMBRE = "Holl's Pizzas";
const TITULO = "Holl's Pizzas | Borde relleno de queso en Posadas";
const DESCRIPCION = 'Pizzas con borde relleno de queso en Posadas, Misiones. Delivery y para retirar en 3 de Febrero 1699. Abrimos de 20 a 00, menos martes.';
const PEDIDOS = 'https://hollspizzas.com/products';
const DIAS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hora = (h) => String(h % 24).padStart(2, '0') + ':00';

function datos(url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: NOMBRE,
    description: DESCRIPCION,
    ...(url && { '@id': url + '#pizzeria', url, image: url + 'img/og.jpg' }),
    logo: url ? url + 'img/logo.webp' : undefined,
    servesCuisine: 'Pizza',
    telephone: '+54 376 4743367',
    address: { '@type': 'PostalAddress', streetAddress: '3 de Febrero 1699', addressLocality: 'Posadas', addressRegion: 'Misiones', addressCountry: 'AR' },
    geo: { '@type': 'GeoCoordinates', latitude: -27.36586206, longitude: -55.89029095 },
    hasMap: 'https://www.google.com/maps/search/?api=1&query=-27.36586206,-55.89029095',
    openingHoursSpecification: CIERRE.flatMap((cierra, d) => cierra ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DIAS[d], opens: '20:00', closes: hora(cierra) }] : []),
    sameAs: ['https://www.instagram.com/hollspizzas'],
    potentialAction: { '@type': 'OrderAction', target: { '@type': 'EntryPoint', urlTemplate: PEDIDOS, actionPlatform: 'https://schema.org/DesktopWebPlatform' }, deliveryMethod: ['http://purl.org/goodrelations/v1#DeliveryModeOwnFleet', 'http://purl.org/goodrelations/v1#DeliveryModePickUp'] },
    hasMenu: {
      '@type': 'Menu',
      name: 'Carta',
      hasMenuSection: [{
        '@type': 'MenuSection',
        name: 'Pizzas con borde relleno de queso',
        hasMenuItem: PIZZAS.map(([, nombre, extras, entera, media]) => ({
          '@type': 'MenuItem', name: nombre, description: `${extras}. Media: ${plata(media)}`,
          offers: { '@type': 'Offer', price: entera, priceCurrency: 'ARS' },
        })),
      }],
    },
  };
}

function seo(url) {
  const og = [
    ['og:type', 'website'], ['og:locale', 'es_AR'], ['og:site_name', NOMBRE], ['og:title', TITULO], ['og:description', DESCRIPCION],
    ['og:image:width', '1200'], ['og:image:height', '630'], ['og:image:alt', "Pizza de Holl's con borde relleno de queso"],
    ...(url ? [['og:url', url], ['og:image', url + 'img/og.jpg']] : []),
  ].map(([p, c]) => `<meta property="${p}" content="${esc(c)}">`);
  return [
    url ? '<meta name="robots" content="index, follow, max-image-preview:large">' : '<meta name="robots" content="noindex">',
    ...(url ? [`<link rel="canonical" href="${url}">`] : []),
    ...og,
    '<meta name="twitter:card" content="summary_large_image">',
    ...(url ? [`<meta name="twitter:image" content="${url}img/og.jpg">`] : []),
    `<script type="application/ld+json">${JSON.stringify(datos(url))}</script>`,
  ].join('\n');
}

function llms(url) {
  const filas = PIZZAS.map(([, n, e, ent, med]) => `- ${n} (${e}): entera ${plata(ent)}, media ${plata(med)}`);
  return `# ${NOMBRE}

> Pizzería de Posadas, Misiones, Argentina. Pizzas con borde relleno de queso, con delivery y para retirar.

- Dirección: 3 de Febrero 1699, Posadas, Misiones
- Horarios: lunes, miércoles, jueves y domingo de 20:00 a 00:00; viernes y sábado de 20:00 a 01:00; martes cerrado
- Pedidos online: ${PEDIDOS}
- WhatsApp: https://wa.me/543764743367
- Instagram: https://www.instagram.com/hollspizzas
- Sitio: ${url}

## Carta
Todas las pizzas llevan borde relleno de queso, salsa, muzzarella y aceitunas. Se puede pedir mitad y mitad.

${filas.join('\n')}
`;
}

function generar(html, url = '') {
  html = entre(html, 'seo', '\n' + seo(url) + '\n');
  return entre(html, 'lista', PIZZAS.map(fila).join('') + '\n    ');
}

module.exports = { generar };

if (require.main === module) {
  const arg = process.argv[2];
  const url = arg ? arg.replace(/\/+$/, '') + '/' : '';
  if (arg && !/^https:\/\/[^/\s]+/.test(url)) throw new Error('El dominio tiene que empezar con https://');
  fs.writeFileSync('index.html', generar(fs.readFileSync('index.html', 'utf8'), url));
  if (url) {
    fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url}sitemap.xml\n`);
    fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}</loc></url>\n</urlset>\n`);
    fs.writeFileSync('llms.txt', llms(url));
  }
  console.log(url ? `Listo para salir en ${url}` : 'Modo demo (noindex)');
}
