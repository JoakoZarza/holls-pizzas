// [archivo de foto, nombre, extras sobre la base, precio entera, precio media]
const PIZZAS = [
  ['muzzarella', 'Muzzarella', 'Orégano', 15000, 8000],
  ['muzza-jamon', 'Muzzarella con jamón', 'Jamón y orégano', 18000, 9500],
  ['muzza-morron', 'Muzzarella con morrón', 'Morrones y orégano', 18000, 9500],
  ['muzza-anchoas', 'Muzzarella con anchoas', 'Anchoas y orégano', 18000, 9500],
  ['muzza-jamon-morron', 'Jamón y morrón', 'Jamón, morrones y orégano', 20000, 10500],
  ['muzza-jamon-anchoas', 'Jamón y anchoas', 'Jamón, anchoas y orégano', 20000, 10500],
  ['napolitana', 'Napolitana', 'Tomate en rodajas, provenzal casero y queso rallado', 18500, 10000],
  ['napolitana-jamon', 'Napolitana con jamón', 'Jamón, tomate, provenzal casero y queso rallado', 20500, 10700],
  ['fugazzeta', 'Fugazzeta', 'Cebollas salteadas al vino blanco', 18500, 9700],
  ['fugazzeta-jamon', 'Fugazzeta con jamón', 'Jamón y cebollas salteadas al vino blanco', 20500, 10700],
  ['fugazzeta-azul', 'Fugazzeta con queso azul', 'Queso azul y cebollas salteadas al vino blanco', 20500, 10700],
  ['humita', 'Humita', 'Choclo amarillo y salsa blanca', 18500, 9700],
  ['rucula', 'Rúcula y parmesano', 'Rúcula y parmesano', 19000, 10000],
  ['tropical', 'Tropical', 'Ananá', 19500, 10200],
  ['tropical-jamon', 'Tropical con jamón', 'Ananá y jamón', 21500, 11200],
  ['tropical-azul', 'Tropical con queso azul', 'Ananá y queso azul', 21500, 11200],
  ['cuatro-quesos', 'Cuatro quesos', 'Sardo, provolone y queso azul', 21500, 11200],
  ['pepperoni', 'Pepperoni', 'Pepperoni y orégano', 22000, 11500],
  ['cheddar-panceta', 'Cheddar y panceta', 'Cheddar y panceta ahumada', 22000, 11500],
];

// Hora de cierre por día (0 = domingo); abre 20:00. 25 = 01:00 del día siguiente.
const CIERRE = [24, 24, 0, 24, 24, 25, 25];

// dia 0-6 y hora 0-23 en horario de Posadas
function abierto(dia, hora) {
  if (hora >= 20) return CIERRE[dia] > hora;
  return CIERRE[(dia + 6) % 7] - 24 > hora;
}

function ahoraEnPosadas(fecha = new Date()) {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Cordoba', weekday: 'short', hour: 'numeric', hourCycle: 'h23',
  }).formatToParts(fecha);
  const v = (t) => p.find((x) => x.type === t).value;
  return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v('weekday')), hora: Number(v('hour')) };
}

if (typeof module !== 'undefined') module.exports = { PIZZAS, abierto, ahoraEnPosadas };

if (typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);
  const plata = (n) => '$' + n.toLocaleString('es-AR');

  const marcarHorario = () => {
    const { dia, hora } = ahoraEnPosadas();
    const esta = abierto(dia, hora);
    $('estado').textContent = esta ? 'Abierto ahora' : 'Cerrado ahora, abrimos a las 20 (martes no)';
    $('estado').className = `estado ${esta ? 'si' : 'no'}`;
    // Después de medianoche sigue corriendo el turno del día anterior
    const diaTurno = esta && hora < 20 ? (dia + 6) % 7 : dia;
    document.querySelectorAll('tr[data-dias]').forEach((tr) => tr.classList.toggle('hoy', Number(tr.dataset.dias) === diaTurno));
  };
  marcarHorario();
  setInterval(marcarHorario, 60000);

  $('lista').innerHTML = PIZZAS.map(([foto, nombre, extras, entera, media], i) => `
    <li data-aparece style="--i:${i % 4}">
      <img src="img/${foto}.webp" alt="" loading="lazy" width="600" height="560">
      <h3>${nombre}</h3>
      <p>${extras}</p>
      <dl><div><dt>Entera</dt><dd>${plata(entera)}</dd></div><div><dt>Media</dt><dd>${plata(media)}</dd></div></dl>
    </li>`).join('');

  const izq = $('izq');
  const der = $('der');
  const opciones = PIZZAS.map(([foto, nombre]) => `<option value="${foto}">${nombre}</option>`).join('');
  izq.innerHTML = der.innerHTML = opciones;
  izq.value = 'pepperoni';
  der.value = 'rucula';

  // La mitad nueva entra girando cuando ya cargó
  const cambiarFoto = (img, src) => {
    if (img.getAttribute('src') === src) return;
    img.classList.add('cambia');
    img.onload = img.onerror = () => requestAnimationFrame(() => img.classList.remove('cambia'));
    img.src = src;
  };
  const armar = () => {
    const [a, b] = [izq, der].map((s) => s.selectedOptions[0].text);
    cambiarFoto($('foto-izq'), `img/${izq.value}.webp`);
    cambiarFoto($('foto-der'), `img/${der.value}.webp`);
    $('plato').setAttribute('aria-label', `Pizza mitad ${a} y mitad ${b}`);
    $('pedir-mitad').href = 'https://wa.me/543764743367?text=' +
      encodeURIComponent(`¡Hola! Quiero una pizza mitad ${a} y mitad ${b}.`);
  };
  izq.addEventListener('change', armar);
  der.addEventListener('change', armar);
  armar();

  // Títulos letra por letra (el texto completo queda en aria-label)
  document.querySelectorAll('[data-letras]').forEach((titulo) => {
    let i = 0;
    const partir = (nodo) => {
      [...nodo.childNodes].forEach((hijo) => {
        if (hijo.nodeType !== 3) return partir(hijo);
        const trozos = hijo.textContent.split(/(\s+)/).map((t) => {
          if (!t.trim()) return document.createTextNode(t);
          const palabra = document.createElement('span');
          palabra.className = 'palabra';
          palabra.ariaHidden = 'true';
          [...t].forEach((c) => {
            const letra = document.createElement('span');
            letra.className = 'letra';
            letra.style.setProperty('--i', i++);
            letra.textContent = c;
            palabra.append(letra);
          });
          return palabra;
        });
        hijo.replaceWith(...trozos);
      });
    };
    partir(titulo);
  });

  const ver = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visto');
    ver.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  requestAnimationFrame(() => document.querySelectorAll('[data-letras], [data-aparece]').forEach((el) => ver.observe(el)));
}
