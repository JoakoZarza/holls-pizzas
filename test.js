// node test.js
const assert = require('node:assert');
const fs = require('node:fs');
const { PIZZAS, abierto, ahoraEnPosadas, paso } = require('./app.js');

assert(!abierto(1, 19) && abierto(1, 20) && abierto(1, 23), 'lunes 20 a 00');
assert(!abierto(2, 0) && !abierto(2, 21), 'lunes cierra a las 00, martes cerrado');
assert(abierto(6, 0) && !abierto(6, 1), 'viernes sigue hasta la 01');
assert(abierto(0, 0) && !abierto(0, 1), 'sábado sigue hasta la 01');
assert(!abierto(1, 0) && !abierto(3, 0), 'domingo y martes no siguen');
assert.deepStrictEqual(ahoraEnPosadas(new Date('2026-12-15T02:30:00Z')), { dia: 1, hora: 23 });
assert.strictEqual(PIZZAS.length, 19);
for (const [foto] of PIZZAS) assert(fs.existsSync(`img/${foto}.webp`), foto);
const p = { x: 0, y: 0, vx: 100, vy: -700, giro: 0, vgiro: 90 };
let techo = 0;
for (let t = 0; t < 60; t++) techo = Math.min(techo, paso(p, 1 / 60).y);
assert(techo < -100 && p.y > 0 && p.x > 99, 'el emoji sube, cae y avanza');
const { generar } = require('./build.js');
const index = fs.readFileSync('index.html', 'utf8');
assert.strictEqual(generar(index), index, 'index.html desactualizado: correr node build.js');
const vivo = generar(index, 'https://ejemplo.com.ar/');
assert(vivo.includes('<link rel="canonical" href="https://ejemplo.com.ar/">') && !vivo.includes('noindex'), 'modo salir');
for (const html of [index, vivo]) {
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.strictEqual(ld.hasMenu.hasMenuSection[0].hasMenuItem.length, 19);
  assert.strictEqual(ld.openingHoursSpecification.length, 6);
}
assert.strictEqual(generar(vivo, 'https://ejemplo.com.ar/'), vivo, 'idempotente');
console.log('OK');
