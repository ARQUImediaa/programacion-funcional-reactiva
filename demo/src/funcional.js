// Parte funcional: funciones puras, composición y datos inmutables.
// Ninguna función de este archivo lee ni escribe estado externo.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.Funcional = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  // pipe(f, g, h)(x) === h(g(f(x))): compone funciones de izquierda a derecha.
  const pipe = (...fns) => (valor) => fns.reduce((acc, fn) => fn(acc), valor);

  // Quita tildes y mayúsculas para comparar: "Ángular" -> "angular".
  const normalizar = (texto) =>
    texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

  // Función de orden superior: devuelve una función que ya "recuerda" la consulta.
  const coincideCon = (consulta) => {
    const q = normalizar(consulta);
    return (item) => normalizar(item).includes(q);
  };

  // Primero los que empiezan con la consulta, luego los que solo la contienen.
  const puntaje = (consulta) => (item) =>
    normalizar(item).startsWith(normalizar(consulta)) ? 0 : 1;

  // Crea una copia ordenada: [...lista] evita mutar el arreglo original.
  const ordenarPor = (puntajeDe) => (lista) =>
    [...lista].sort((a, b) => puntajeDe(a) - puntajeDe(b) || a.localeCompare(b));

  const filtrarPor = (predicado) => (lista) => lista.filter(predicado);
  const limitar = (n) => (lista) => lista.slice(0, n);

  // Función pura: mismo catálogo + misma consulta = mismo resultado, siempre.
  const buscarEnCatalogo = (catalogo, consulta, maximo = 8) =>
    pipe(
      filtrarPor(coincideCon(consulta)),
      ordenarPor(puntaje(consulta)),
      limitar(maximo)
    )(catalogo);

  return { pipe, normalizar, coincideCon, buscarEnCatalogo };
});
