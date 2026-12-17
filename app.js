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

// Un cuadro de caída libre: px, segundos, y hacia abajo
const GRAVEDAD = 1800;
function paso(p, dt) {
  p.vy += GRAVEDAD * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.giro += p.vgiro * dt;
  return p;
}

const plata = (n) => '$' + n.toLocaleString('es-AR');
// La carta se escribe en index.html con `node build.js`, para que buscadores e IA la lean sin JS
const fila = ([foto, nombre, extras, entera, media], i) => `
    <li data-aparece style="--i:${i % 4}">
      <div class="foto"><i></i><i></i><i></i><img src="img/${foto}.webp" alt="" loading="lazy" width="600" height="560"></div>
      <h3>${nombre}</h3>
      <p>${extras}</p>
      <dl><div><dt>Entera</dt><dd>${plata(entera)}</dd></div><div><dt>Media</dt><dd>${plata(media)}</dd></div></dl>
    </li>`;

if (typeof module !== 'undefined') module.exports = { PIZZAS, CIERRE, abierto, ahoraEnPosadas, paso, plata, fila };

if (typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);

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
        if (hijo.nodeType !== 3) return hijo.classList.contains('solo-lector') || partir(hijo);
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

  // Las fotos solo se mueven mientras están en pantalla
  const enVista = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('vivo', e.isIntersecting)));
  document.querySelectorAll('#lista .foto').forEach((f) => enVista.observe(f));

  // Easter egg: tocar un lugar "no tocable" hace saltar un emoji
  const EMOJIS = [['🍕', '1f355'], ['😍', '1f60d'], ['🤤', '1f924']];
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const azar = (min, max) => min + Math.random() * (max - min);
  let volando = 0;
  document.addEventListener('click', (e) => {
    if (sinMovimiento.matches || volando >= 30) return;
    if (e.target.closest('a, button, input, select, textarea, label, summary') || !getSelection().isCollapsed) return;
    const [letra, codigo] = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    // Imagen con el dibujo de iOS; si no carga, queda el emoji del dispositivo
    const el = new Image();
    el.src = `https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/${codigo}.png`;
    el.alt = '';
    let nodo = el;
    el.onerror = () => {
      const texto = document.createElement('span');
      texto.textContent = letra;
      texto.className = nodo.className;
      texto.setAttribute('aria-hidden', 'true');
      nodo.replaceWith(texto);
      nodo = texto;
    };
    el.className = 'salta';
    document.body.append(el);
    volando++;
    const p = { x: e.clientX, y: e.clientY, vx: azar(-260, 260), vy: azar(-850, -550), giro: azar(-30, 30), vgiro: azar(-300, 300) };
    let antes = performance.now();
    const cuadro = (ahora) => {
      paso(p, Math.min((ahora - antes) / 1000, 0.05));
      antes = ahora;
      nodo.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.giro}deg)`;
      if (p.y < innerHeight + 60) return requestAnimationFrame(cuadro);
      nodo.remove();
      volando--;
    };
    cuadro(antes);
  });
}
