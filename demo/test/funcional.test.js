const test = require('node:test');
const assert = require('node:assert/strict');
const Catalogo = require('../src/catalogo.js');
const { buscarEnCatalogo, pipe, normalizar } = require('../src/funcional.js');

test('función pura: misma entrada, mismo resultado', () => {
  assert.deepEqual(buscarEnCatalogo(Catalogo, 'ja'), buscarEnCatalogo(Catalogo, 'ja'));
  assert.deepEqual(buscarEnCatalogo(Catalogo, 'ja'), ['Java', 'JavaScript', 'Django']);
});

test('inmutabilidad: no modifica el catálogo (está congelado)', () => {
  const copiaAntes = [...Catalogo];
  buscarEnCatalogo(Catalogo, 'r');
  assert.deepEqual([...Catalogo], copiaAntes);
  assert.ok(Object.isFrozen(Catalogo));
});

test('ignora tildes y mayúsculas', () => {
  assert.equal(normalizar('  ÁNGULAR '), 'angular');
  assert.deepEqual(buscarEnCatalogo(Catalogo, 'ANGULAR'), ['Angular']);
});

test('los que empiezan con la consulta van primero', () => {
  const [primero] = buscarEnCatalogo(Catalogo, 'ja');
  assert.equal(primero, 'Java');
});

test('composición: pipe aplica las funciones de izquierda a derecha', () => {
  const sumarUno = (x) => x + 1;
  const duplicar = (x) => x * 2;
  assert.equal(pipe(sumarUno, duplicar)(3), 8);   // (3+1)*2
  assert.equal(pipe(duplicar, sumarUno)(3), 7);   // (3*2)+1
});

test('consulta sin coincidencias devuelve lista vacía', () => {
  assert.deepEqual(buscarEnCatalogo(Catalogo, 'zzzz'), []);
});
