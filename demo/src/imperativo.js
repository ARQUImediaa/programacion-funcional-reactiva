// Versión imperativa, tal como la escribiría casi cualquiera la primera vez:
// un listener, una petición por tecla y asignar lo que llegue.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.Imperativo = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  function crearBuscadorImperativo({ buscar, alSolicitar, alMostrar }) {
    return {
      alEscribir(texto) {
        const consulta = texto.trim();
        if (consulta === '') return alMostrar('', []);
        alSolicitar(consulta);
        buscar(consulta)
          .then((lista) => alMostrar(consulta, lista)) // pisa lo anterior aunque sea viejo
          .catch((error) => alMostrar(consulta, [], error.message));
      },
    };
  }
  return { crearBuscadorImperativo };
});
