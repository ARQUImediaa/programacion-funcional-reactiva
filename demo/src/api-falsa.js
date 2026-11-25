// "Servidor" simulado. Reproduce lo que pasa en una API real: las consultas
// cortas devuelven más resultados y tardan más, así que las respuestas pueden
// llegar en distinto orden al que se pidieron.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./catalogo.js'), require('./funcional.js'));
  } else raiz.ApiFalsa = fabrica(raiz.Catalogo, raiz.Funcional);
})(typeof self !== 'undefined' ? self : this, function (Catalogo, Funcional) {
  // Latencia determinista (ms): 1 letra 740, 2 letras 580, ... mínimo 120.
  const latenciaPorDefecto = (consulta) => Math.max(120, 900 - 160 * consulta.length);

  function crearApi({ latencia = latenciaPorDefecto, catalogo = Catalogo } = {}) {
    // Devuelve una Promise, igual que fetch. Acepta AbortSignal para cancelar.
    return function buscar(consulta, { signal } = {}) {
      return new Promise((resolver, rechazar) => {
        const abortar = () => {
          clearTimeout(temporizador);
          const error = new Error('Solicitud cancelada');
          error.name = 'AbortError';
          rechazar(error);
        };
        const temporizador = setTimeout(() => {
          signal && signal.removeEventListener('abort', abortar);
          if (consulta === 'error') return rechazar(new Error('500: el servidor falló'));
          resolver(Funcional.buscarEnCatalogo(catalogo, consulta));
        }, latencia(consulta));
        if (signal) {
          if (signal.aborted) return abortar();
          signal.addEventListener('abort', abortar, { once: true });
        }
      });
    };
  }

  return { crearApi, latenciaPorDefecto };
});
