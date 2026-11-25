# Demo: buscador funcional y reactivo

Caso de prueba del video de programación funcional y reactiva (Arqui). Compara un autocompletado imperativo con uno reactivo (RxJS 7.8.1).

```
npm run ejemplos   # ejemplos funcionales en terminal
npm test           # 13 pruebas con reloj simulado (probado con Node 24)
```

Abrir `index.html` con doble clic (sin servidor ni internet). Botones «Escribir react rápido / lento» para repetir el experimento.

- `src/funcional.js`: funciones puras (`pipe`, `buscarEnCatalogo`)
- `src/api-falsa.js`: API simulada, latencia = max(120, 900 − 160 × letras) ms
- `src/imperativo.js` y `src/reactivo.js`: las dos versiones
- `vendor/`: RxJS incluido, no hace falta `npm install`
