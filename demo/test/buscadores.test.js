// Escenario central: alguien escribe "react" rápido (una tecla cada 100 ms).
// La API tarda más con menos letras, así que las respuestas llegan al revés.
const test = require('node:test');
const assert = require('node:assert/strict');
const { crearApi } = require('../src/api-falsa.js');
const { crearBuscadorImperativo } = require('../src/imperativo.js');
const { crearBuscadorReactivo } = require('../src/reactivo.js');
const { avanzar, escribir, crearRegistro, Subject } = require('./ayudas.js');

const iniciar = (t) => t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });

test('IMPERATIVO: la respuesta vieja pisa a la nueva (condición de carrera)', async (t) => {
  iniciar(t);
  const reg = crearRegistro();
  const buscador = crearBuscadorImperativo({
    buscar: crearApi(), alSolicitar: reg.alSolicitar, alMostrar: reg.alMostrar,
  });

  await escribir(t, 'react', 100, (txt) => buscador.alEscribir(txt));
  await avanzar(t, 1000);

  assert.deepEqual(reg.eventos.solicitudes, ['r', 're', 'rea', 'reac', 'react']); // 5 peticiones
  assert.deepEqual(reg.eventos.mostrados.map((m) => m.consulta),
    ['react', 'reac', 'rea', 're', 'r']);                                          // llegan al revés
  assert.equal(reg.ultimo().consulta, 'r'); // lo que queda en pantalla es de "r", no de "react"
});

test('REACTIVO: una sola petición y la pantalla coincide con lo escrito', async (t) => {
  iniciar(t);
  const reg = crearRegistro();
  const entrada$ = new Subject();
  crearBuscadorReactivo({ entrada$, buscar: crearApi(), ...reg });

  await escribir(t, 'react', 100, (txt) => entrada$.next(txt));
  await avanzar(t, 1000);

  assert.deepEqual(reg.eventos.solicitudes, ['react']);          // debounce: 1 de 5
  assert.deepEqual(reg.eventos.mostrados.map((m) => m.consulta), ['react']);
  assert.deepEqual(reg.ultimo().lista, ['React', 'React Native']);
});

test('REACTIVO: switchMap cancela solo las peticiones que aún no terminaron', async (t) => {
  iniciar(t);
  const reg = crearRegistro();
  const entrada$ = new Subject();
  crearBuscadorReactivo({ entrada$, buscar: crearApi(), ...reg });

  // Escribe lento: una tecla cada 450 ms (más que el debounce de 300 ms).
  // "r" y "re" siguen en vuelo cuando llega la siguiente consulta; "rea" y "reac" ya terminaron.
  await escribir(t, 'react', 450, (txt) => entrada$.next(txt));
  await avanzar(t, 1000);

  assert.deepEqual(reg.eventos.solicitudes, ['r', 're', 'rea', 'reac', 'react']);
  assert.deepEqual(reg.eventos.canceladas, ['r', 're']);
  assert.deepEqual(reg.eventos.mostrados.map((m) => m.consulta), ['rea', 'reac', 'react']);
  assert.equal(reg.ultimo().consulta, 'react'); // nunca queda una respuesta vieja al final
});

test('REACTIVO: con un servidor lento cancela todas las anteriores y muestra solo la última', async (t) => {
  iniciar(t);
  const reg = crearRegistro();
  const entrada$ = new Subject();
  crearBuscadorReactivo({ entrada$, buscar: crearApi({ latencia: () => 1000 }), ...reg });

  await escribir(t, 'react', 450, (txt) => entrada$.next(txt));
  await avanzar(t, 1500);

  assert.deepEqual(reg.eventos.canceladas, ['r', 're', 'rea', 'reac']);
  assert.deepEqual(reg.eventos.mostrados.map((m) => m.consulta), ['react']);
});

test('REACTIVO: distinctUntilChanged evita repetir la misma consulta', async (t) => {
  iniciar(t);
  const reg = crearRegistro();
  const entrada$ = new Subject();
  crearBuscadorReactivo({ entrada$, buscar: crearApi(), ...reg });

  entrada$.next('java');
  await avanzar(t, 1000);
  entrada$.next('java ');   // solo cambia un espacio: tras trim es la misma consulta
  await avanzar(t, 1000);

  assert.deepEqual(reg.eventos.solicitudes, ['java']);
});

test('REACTIVO: un error del servidor no mata el flujo', async (t) => {
  iniciar(t);
  const reg = crearRegistro();
  const entrada$ = new Subject();
  crearBuscadorReactivo({ entrada$, buscar: crearApi(), ...reg });

  entrada$.next('error');
  await avanzar(t, 1000);
  assert.equal(reg.ultimo().error, '500: el servidor falló');

  entrada$.next('java');    // el flujo sigue vivo después del error
  await avanzar(t, 1000);
  assert.equal(reg.ultimo().consulta, 'java');
  assert.equal(reg.ultimo().error, undefined);
  assert.ok(reg.ultimo().lista.includes('Java'));
});

test('REACTIVO: borrar el texto limpia los resultados sin pedir nada', async (t) => {
  iniciar(t);
  const reg = crearRegistro();
  const entrada$ = new Subject();
  crearBuscadorReactivo({ entrada$, buscar: crearApi(), ...reg });

  entrada$.next('java');
  await avanzar(t, 1000);
  entrada$.next('');
  await avanzar(t, 1000);

  assert.deepEqual(reg.eventos.solicitudes, ['java']);
  assert.deepEqual(reg.ultimo(), { consulta: '', lista: [], error: undefined });
});
