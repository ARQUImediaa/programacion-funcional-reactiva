// Utilidades de prueba: reloj simulado + entrada reactiva controlada.
const { Subject } = require('../vendor/rxjs.umd.min.js');

// Avanza el reloj simulado y deja correr las Promises pendientes en cada paso.
async function avanzar(t, ms, paso = 10) {
  for (let transcurrido = 0; transcurrido < ms; transcurrido += paso) {
    t.mock.timers.tick(paso);
    await Promise.resolve();
    await Promise.resolve();
  }
}

// Simula a alguien escribiendo: una tecla cada `cadaMs`, acumulando el texto.
async function escribir(t, texto, cadaMs, enviar) {
  for (let i = 1; i <= texto.length; i++) {
    enviar(texto.slice(0, i));
    await avanzar(t, cadaMs);
  }
}

// Registro de lo que ocurre, para hacer afirmaciones sobre ello.
function crearRegistro() {
  const eventos = { solicitudes: [], canceladas: [], mostrados: [] };
  return {
    eventos,
    alSolicitar: (q) => eventos.solicitudes.push(q),
    alCancelar: (q) => eventos.canceladas.push(q),
    alMostrar: (consulta, lista, error) => eventos.mostrados.push({ consulta, lista, error }),
    ultimo: () => eventos.mostrados[eventos.mostrados.length - 1],
  };
}

module.exports = { avanzar, escribir, crearRegistro, Subject };
