// Conexión con el DOM: el único archivo del demo que toca la página.
(function () {
  const { fromEvent } = rxjs;
  const { map } = rxjs.operators;
  const entrada = document.getElementById('texto');
  const buscar = ApiFalsa.crearApi();
  let t0 = null; // instante de la primera tecla, para mostrar tiempos relativos

  const textoActual = () => entrada.value.trim();
  const ms = () => (t0 === null ? 0 : Math.round(performance.now() - t0));

  function crearPanel(id) {
    const raiz = document.getElementById(id);
    const el = (s) => raiz.querySelector(s);
    const cont = { solicitudes: 0, canceladas: 0 };
    const log = (clase, texto) => {
      const linea = document.createElement('div');
      linea.className = clase;
      linea.textContent = `${String(ms()).padStart(5)} ms  ${texto}`;
      el('[data-log]').appendChild(linea);
      el('[data-log]').scrollTop = el('[data-log]').scrollHeight;
    };
    const contar = (clave) => { cont[clave]++; el(`[data-c="${clave}"]`).textContent = cont[clave]; };
    return {
      reiniciar() {
        cont.solicitudes = cont.canceladas = 0;
        raiz.querySelectorAll('[data-c]').forEach((n) => (n.textContent = '0'));
        el('[data-log]').textContent = '';
        el('[data-lista]').textContent = '';
        const e = el('[data-estado]'); e.className = 'estado'; e.textContent = 'Esperando…';
      },
      alSolicitar(q) { contar('solicitudes'); log('sol', `→ pide «${q}»`); },
      alCancelar(q) { contar('canceladas'); log('cancel', `✕ cancela «${q}»`); },
      alMostrar(consulta, lista, error) {
        const e = el('[data-estado]');
        const lis = el('[data-lista]');
        lis.textContent = '';
        lista.forEach((item) => { const li = document.createElement('li'); li.textContent = item; lis.appendChild(li); });
        if (error) { log('err', `← «${consulta}» falló: ${error}`); e.className = 'estado mal'; e.textContent = `Error: ${error}`; return; }
        const actual = textoActual();
        if (consulta === actual) {
          if (consulta !== '') log('ok', `← llega «${consulta}» (${lista.length})`);
          e.className = 'estado bien'; e.textContent = consulta === '' ? 'Sin búsqueda' : `Resultados de «${consulta}»: correctos`;
        } else {
          log('viejo', `← llega «${consulta}» y ya escribiste «${actual}»`);
          e.className = 'estado mal'; e.textContent = `Mostrando resultados de «${consulta}», pero escribiste «${actual}»`;
        }
      },
    };
  }

  const panelImp = crearPanel('imperativo');
  const panelRea = crearPanel('reactivo');

  // Versión imperativa: listener clásico.
  const imperativo = Imperativo.crearBuscadorImperativo({ buscar, alSolicitar: panelImp.alSolicitar, alMostrar: panelImp.alMostrar });
  entrada.addEventListener('input', () => imperativo.alEscribir(entrada.value));

  // Versión reactiva: el mismo evento, convertido en flujo.
  Reactivo.crearBuscadorReactivo({
    entrada$: fromEvent(entrada, 'input').pipe(map(() => entrada.value)),
    buscar,
    alSolicitar: panelRea.alSolicitar, alCancelar: panelRea.alCancelar, alMostrar: panelRea.alMostrar,
  });

  // Marca el cero del reloj en la primera tecla de cada intento.
  entrada.addEventListener('input', () => { if (t0 === null) t0 = performance.now(); });

  function limpiar() {
    entrada.value = ''; t0 = null; panelImp.reiniciar(); panelRea.reiniciar(); entrada.focus();
  }
  // Escribe automáticamente para que el video sea repetible.
  function escribirSolo(texto, cadaMs) {
    limpiar();
    let i = 0;
    const paso = () => {
      i++; entrada.value = texto.slice(0, i);
      entrada.dispatchEvent(new Event('input', { bubbles: true }));
      if (i < texto.length) setTimeout(paso, cadaMs);
    };
    setTimeout(paso, 200);
  }
  document.getElementById('rapido').addEventListener('click', () => escribirSolo('react', 100));
  document.getElementById('lento').addEventListener('click', () => escribirSolo('react', 450));
  document.getElementById('limpiar').addEventListener('click', limpiar);
})();
