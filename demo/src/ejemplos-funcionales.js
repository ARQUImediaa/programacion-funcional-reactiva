// Ejemplos cortos de programación funcional para la primera parte del video.
// Ejecutar: npm run ejemplos   (o: node src/ejemplos-funcionales.js)
const { pipe } = require('./funcional.js');

const titulo = (t) => console.log(`\n=== ${t} ===`);
const pedidos = Object.freeze([
  Object.freeze({ id: 1, cliente: 'Ana', total: 120000, pagado: true }),
  Object.freeze({ id: 2, cliente: 'Luis', total: 45000, pagado: false }),
  Object.freeze({ id: 3, cliente: 'Ana', total: 80000, pagado: true }),
  Object.freeze({ id: 4, cliente: 'Marta', total: 200000, pagado: true }),
]);

// 1. Función impura vs pura -------------------------------------------------
titulo('1. Pura vs impura');
let acumulado = 0;
const sumarImpura = (x) => { acumulado += x; return acumulado; }; // depende de y cambia estado externo
const sumarPura = (a, b) => a + b;                                 // solo depende de sus argumentos
console.log('impura(10), impura(10):', sumarImpura(10), sumarImpura(10), '<- mismo llamado, distinto resultado');
console.log('pura(10,10), pura(10,10):', sumarPura(10, 10), sumarPura(10, 10));

// 2. Imperativo vs declarativo ---------------------------------------------
titulo('2. Total de lo pagado: imperativo vs declarativo');
let totalImperativo = 0;
for (let i = 0; i < pedidos.length; i++) {
  if (pedidos[i].pagado) totalImperativo += pedidos[i].total;
}
const totalDeclarativo = pedidos.filter((p) => p.pagado).map((p) => p.total).reduce((a, b) => a + b, 0);
console.log('imperativo :', totalImperativo);
console.log('declarativo:', totalDeclarativo);

// 3. Funciones de orden superior -------------------------------------------
titulo('3. Orden superior: una función que devuelve otra función');
const mayorA = (minimo) => (pedido) => pedido.total > minimo;
console.log('pedidos > 100000:', pedidos.filter(mayorA(100000)).map((p) => p.id));
console.log('pedidos >  50000:', pedidos.filter(mayorA(50000)).map((p) => p.id));

// 4. Composición ------------------------------------------------------------
titulo('4. Composición con pipe');
const clientesPagadores = pipe(
  (lista) => lista.filter((p) => p.pagado),
  (lista) => lista.map((p) => p.cliente),
  (nombres) => [...new Set(nombres)],
  (nombres) => nombres.sort()
);
console.log('clientes que han pagado:', clientesPagadores(pedidos));

// 5. Inmutabilidad ----------------------------------------------------------
titulo('5. Inmutabilidad: se devuelve una copia, el original no cambia');
const conDescuento = (pedido, porcentaje) => ({ ...pedido, total: pedido.total * (1 - porcentaje) });
const nuevo = conDescuento(pedidos[0], 0.1);
console.log('original:', pedidos[0].total, '| copia con 10%:', nuevo.total);
try {
  (() => { 'use strict'; pedidos[0].total = 1; })(); // en modo estricto, mutar un objeto congelado lanza error
} catch (e) {
  console.log('intentar mutar el original falla ->', e.constructor.name);
}
