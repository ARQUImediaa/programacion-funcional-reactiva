// Versión reactiva: la entrada es un flujo y el comportamiento se declara
// como una cadena de operadores. No hay estado compartido que sincronizar.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('../vendor/rxjs.umd.min.js'));
  } else raiz.Reactivo = fabrica(raiz.rxjs);
})(typeof self !== 'undefined' ? self : this, function (rxjs) {
  const { Observable, of } = rxjs;
  const { map, debounceTime, distinctUntilChanged, switchMap, catchError } = rxjs.operators;

  // Convierte una Promise cancelable en Observable. Al desuscribirse
  // (switchMap lo hace al llegar una consulta nueva) se aborta la petición.
  const comoObservable = (buscar, consulta, { alSolicitar, alCancelar }) =>
    new Observable((suscriptor) => {
      const control = new AbortController();
      let terminada = false;
      alSolicitar(consulta);
      buscar(consulta, { signal: control.signal }).then(
        (lista) => { terminada = true; suscriptor.next(lista); suscriptor.complete(); },
        (error) => { terminada = true; suscriptor.error(error); }
      );
      return () => {
        if (!terminada) { control.abort(); alCancelar(consulta); }
      };
    });

  function crearBuscadorReactivo({
    entrada$, buscar, debounceMs = 300,
    alSolicitar = () => {}, alCancelar = () => {}, alMostrar,
  }) {
    return entrada$
      .pipe(
        map((texto) => texto.trim()),
        debounceTime(debounceMs),            // espera a que el usuario pause
        distinctUntilChanged(),              // no repite la misma consulta
        switchMap((consulta) =>
          consulta === ''
            ? of({ consulta, lista: [] })
            : comoObservable(buscar, consulta, { alSolicitar, alCancelar }).pipe(
                map((lista) => ({ consulta, lista })),
                catchError((error) => of({ consulta, lista: [], error: error.message }))
              )
        )
      )
      .subscribe(({ consulta, lista, error }) => alMostrar(consulta, lista, error));
  }

  return { crearBuscadorReactivo };
});
