// node test.js
const assert = require('node:assert');
const fs = require('node:fs');
const { PIZZAS, abierto, ahoraEnPosadas } = require('./app.js');

assert(!abierto(1, 19) && abierto(1, 20) && abierto(1, 23), 'lunes 20 a 00');
assert(!abierto(2, 0) && !abierto(2, 21), 'lunes cierra a las 00, martes cerrado');
assert(abierto(6, 0) && !abierto(6, 1), 'viernes sigue hasta la 01');
assert(abierto(0, 0) && !abierto(0, 1), 'sábado sigue hasta la 01');
assert(!abierto(1, 0) && !abierto(3, 0), 'domingo y martes no siguen');
assert.deepStrictEqual(ahoraEnPosadas(new Date('2026-12-15T02:30:00Z')), { dia: 1, hora: 23 });
assert.strictEqual(PIZZAS.length, 19);
for (const [foto] of PIZZAS) assert(fs.existsSync(`img/${foto}.webp`), foto);
console.log('OK');
