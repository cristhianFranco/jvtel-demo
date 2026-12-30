/* Efectos de la página con Motion (motion.dev, licencia MIT).
   Fuertes: fotos grandes, cable de servicios y edificio. Suaves: títulos, fotos pequeñas, preguntas y confirmación.
   Todo el contenido se ve completo sin este archivo, y con "reducir movimiento" no se activa. */
(() => {
  const M = window.Motion;
  if (!M || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const todos = (s, d = document) => [...d.querySelectorAll(s)], suave = [.22, 1, .36, 1];
  const crea = (clase, padre, tag = 'span') => {
    const e = document.createElement(tag); e.className = clase; e.setAttribute('aria-hidden', 'true'); padre.append(e); return e;
  };
  document.documentElement.classList.add('fx');

  /* Chispas: un aro y varias partículas que salen de un punto y desaparecen */
  function chispas(padre, x, y, cuantas, radio) {
    const caja = crea('chispas', padre); caja.style.left = x + 'px'; caja.style.top = y + 'px';
    const fin = [M.animate(crea('aro', caja), { scale: [.3, 3.4], opacity: [1, 0] }, { duration: .9, ease: suave }).finished];
    for (let i = 0; i < cuantas; i++) {
      const a = i / cuantas * Math.PI * 2 + Math.random() * .5, r = radio * (.5 + Math.random() * .5);
      fin.push(M.animate(crea('chispa', caja), { x: [0, Math.cos(a) * r], y: [0, Math.sin(a) * r + r * .25], opacity: [1, 1, 0], scale: [1, .3] }, { duration: .6 + Math.random() * .4, ease: suave }).finished);
    }
    Promise.all(fin).then(() => caja.remove());
  }

  /* Arcos eléctricos: cuatro descargas salen del enchufe y recorren el contorno del botón con un trazo irregular */
  function arcos(btn, x0) {
    btn.querySelector('.arcos')?.remove();
    const m = 40, w = btn.offsetWidth, h = btn.offsetHeight, r = parseFloat(getComputedStyle(btn).borderRadius), dpr = Math.min(devicePixelRatio || 1, 2), oscuro = btn.matches('.claro');
    const lienzo = crea('arcos', btn, 'canvas'), c = lienzo.getContext('2d');
    lienzo.width = (w + m * 2) * dpr; lienzo.height = (h + m * 2) * dpr;
    lienzo.style.width = w + m * 2 + 'px'; lienzo.style.height = h + m * 2 + 'px';
    c.setTransform(dpr, 0, 0, dpr, m * dpr, m * dpr); c.lineCap = c.lineJoin = 'round';
    /* Punto del contorno a una distancia d del enchufe, separado o píxeles hacia afuera */
    const punto = (d, o, izq, abajo) => {
      const recto = (izq ? x0 : w - x0) - r, curva = r * Math.PI / 2; let x, y;
      if (d <= recto) { x = d; y = -o }
      else if (d <= recto + curva) { const a = (d - recto) / r; x = recto + Math.sin(a) * (r + o); y = r - Math.cos(a) * (r + o) }
      else { x = recto + r + o; y = r + d - recto - curva }
      return [izq ? x0 - x : x0 + x, abajo ? h - y : y];
    };
    const largo = izq => (izq ? x0 : w - x0) - r + r * Math.PI / 2 + h / 2 - r;
    const traza = (pts, ancho, color, brillo) => {
      c.beginPath(); c.moveTo(...pts[0]);
      for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      c.lineTo(...pts[pts.length - 1]);
      c.lineWidth = ancho; c.strokeStyle = color; c.shadowColor = '#2d9bf0'; c.shadowBlur = brillo * dpr; c.stroke();
    };
    const rayo = pts => {
      traza(pts, 4, 'rgba(45,155,240,.3)', 20);
      traza(pts, 1.1, oscuro ? '#eaf8ff' : '#1a86dc', 8);
    };
    const azar = (a, b) => a + Math.random() * (b - a); let antes = -1;
    M.animate(0, 1, {
      duration: 1, ease: 'linear',
      onUpdate: k => {
        if (k - antes < .04 && k < 1) return; antes = k;
        c.clearRect(-m, -m, w + m * 2, h + m * 2); c.globalAlpha = k < .6 ? 1 : (1 - k) / .4;
        for (const izq of [true, false]) for (const abajo of [true, false]) {
          const L = largo(izq), punta = L * (1 - Math.pow(1 - Math.min(1, k / .75), 3)), cola = Math.max(0, punta - L * .5), pts = [];
          for (let d = cola; d < punta; d += azar(7, 15)) pts.push(punto(d, azar(0, 9), izq, abajo));
          if (pts.length < 2) continue;
          rayo(pts);
          /* Una rama se separa, avanza junto al trazo y se apaga */
          const d = azar(cola, punta), v = azar(9, 15);
          rayo([punto(d, 4, izq, abajo), punto(d + v * .6, 9, izq, abajo), punto(d + v * 1.4, azar(10, 14), izq, abajo), punto(d + v * 2.4, azar(15, 24), izq, abajo)]);
        }
      }
    }).finished.then(() => lienzo.remove());
  }

  /* Fuerte: el enchufe del botón de agendar se conecta y suelta arcos eléctricos alrededor del botón.
     Lo hace al pasar el mouse, al tocarlo y cada vez que el botón entra en pantalla */
  todos('.enchufe').forEach(ench => {
    const btn = ench.closest('.btn'); let espera, suelta;
    const conecta = solo => {
      clearTimeout(espera); clearTimeout(suelta);
      if (solo) btn.classList.add('conecta');
      espera = setTimeout(() => {
        arcos(btn, btn.offsetWidth - 50);
      }, 230);
      if (solo) suelta = setTimeout(() => btn.classList.remove('conecta'), 2000);
    };
    btn.addEventListener('pointerenter', () => conecta(false));
    btn.addEventListener('pointerleave', () => clearTimeout(espera));
    M.inView(btn, () => { const t = setTimeout(() => conecta(true), 900); return () => clearTimeout(t) }, { amount: 1 });
  });

  /* Suave: los títulos aparecen con un movimiento corto */
  todos('main h2:not(#t3)').forEach(h => {
    M.animate(h, { opacity: 0, y: 16 }, { duration: 0 });
    M.inView(h, () => { M.animate(h, { opacity: 1, y: 0 }, { duration: .9, ease: suave }) }, { margin: '0px 0px -8% 0px' });
  });

  /* Fotos: las dos grandes se abren como una persiana; las pequeñas solo aparecen */
  todos('.obra img,.fachadas img').forEach(img => {
    const caja = document.createElement('span'), grande = img.matches('.grande,.fachadas figure:first-child img');
    caja.className = 'foto'; caja.style.borderRadius = getComputedStyle(img).borderRadius;
    img.replaceWith(caja); caja.append(img);
    if (!grande) {
      M.animate(caja, { opacity: 0 }, { duration: 0 });
      M.inView(caja, () => { M.animate(caja, { opacity: 1, '--zoom': [1.04, 1] }, { duration: .9, ease: suave }) }, { amount: .3 });
      return;
    }
    const tablas = Array.from({ length: 9 }, (_, i) => { const t = crea('', caja, 'i'); t.style.top = i * 100 / 9 + '%'; return t });
    M.inView(caja, () => {
      M.animate(tablas, { scaleY: [1, 0] }, { duration: .9, delay: M.stagger(.09), ease: suave }).finished.then(() => tablas.forEach(t => t.remove()));
      M.animate(caja, { '--zoom': [1.28, 1] }, { duration: 1.9, ease: suave });
    }, { amount: .3 });
  });

  /* Fuerte: el cable de servicios se carga al bajar y suelta chispas al encender cada línea */
  const lista = document.querySelector('.lineas ul'), filas = todos('li', lista), riel = document.createElement('div');
  riel.className = 'riel'; lista.before(riel);
  const carga = crea('', riel, 'i'); riel.append(lista);
  const cuenta = fila => {
    const dato = fila.querySelector('.dato'), final = dato.textContent, m = final.match(/^(.* a )(\d+)( k.*)$/);
    if (!m) return;
    dato.style.minWidth = dato.offsetWidth + 'px';
    M.animate(0, +m[2], { duration: 1.4, ease: suave, onUpdate: v => dato.textContent = m[1] + Math.round(v) + m[3], onComplete: () => dato.textContent = final });
  };
  M.scroll(k => {
    carga.style.transform = `scaleY(${k})`;
    const punta = k * riel.offsetHeight;
    filas.forEach(f => {
      const va = punta >= f.offsetTop + 18;
      if (va && !f.contada) { f.contada = true; cuenta(f); chispas(riel, carga.offsetLeft + 1.5, f.offsetTop + 18.5, 14, 64) }
      f.classList.toggle('viva', va);
    });
  }, { target: riel, offset: ['start 80%', 'end 55%'] });

  /* Fuerte: en el edificio, un pulso baja por el cable al elegir sector y el cargador suelta chispas al encender */
  const torre = document.querySelector('#torre'), cable = todos('.linea i', torre), linea = cable[0].parentElement;
  const pulso = crea('pulso', linea);
  const baja = () => M.animate(pulso, { y: [-160, cable[0].offsetHeight - 160], opacity: [0, 1, 1, 0] }, { duration: 1, ease: suave });
  todos('.filtros button').forEach(b => b.addEventListener('click', baja));
  M.inView('.cochera', () => {
    setTimeout(() => { const c = cable[2]; chispas(linea, c.offsetLeft + 1.5, c.offsetTop + c.offsetHeight, 22, 90) }, 1350);
  }, { amount: .5 });

  /* Fuerte: una linterna sigue el cursor con resorte y deja ver los apartamentos apagados */
  if (matchMedia('(hover:hover)').matches) {
    const foco = crea('foco', torre, 'div');
    const lugar = e => { const b = torre.getBoundingClientRect(); return { x: e.clientX - b.left - 280, y: e.clientY - b.top - 280 } };
    torre.addEventListener('pointerenter', e => { M.animate(foco, lugar(e), { duration: 0 }); M.animate(foco, { opacity: 1 }, { duration: .5 }) });
    torre.addEventListener('pointermove', e => M.animate(foco, lugar(e), { type: 'spring', stiffness: 140, damping: 22 }), { passive: true });
    torre.addEventListener('pointerleave', () => M.animate(foco, { opacity: 0 }, { duration: .5 }));
  }

  /* Suave: respuestas y confirmación */
  todos('.dudas details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) M.animate(d.querySelector('p'), { opacity: [0, 1], y: [-4, 0] }, { duration: .4, ease: suave });
  }));
  const listo = document.querySelector('#listo');
  new MutationObserver(() => {
    if (listo.hidden) return;
    const mio = document.querySelector('#mio'), g = mio.querySelector('.mio-garaje');
    chispas(mio, g.offsetWidth * .862, g.offsetTop + g.offsetHeight * .52, 22, 80);
    M.animate([...listo.children], { opacity: [0, 1], y: [8, 0] }, { duration: .5, delay: M.stagger(.05), ease: suave });
  }).observe(listo, { attributes: true, attributeFilter: ['hidden'] });
})();
