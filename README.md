# Programación funcional y reactiva

Entrega de Arquitectura de Software (8.º semestre, 2026-2). Explica programación funcional y reactiva y las prueba con un caso: un buscador con autocompletado escrito de forma imperativa y de forma reactiva (JavaScript + RxJS 7.8.1).

## Contenido

| Carpeta | Qué hay |
|---|---|
| `demo/` | Código del caso de prueba, ejemplos funcionales y 13 pruebas automáticas |
| `entregables/` | `reporte.pdf` y `presentacion.pdf`, con sus fuentes HTML en `fuente/` |
| `docs/` | Guion del video |

## Cómo correr el demo

```
cd demo
npm run ejemplos   # ejemplos funcionales en terminal
npm test           # 13 pruebas con reloj simulado (probado con Node 24)
```

Para ver la comparación abre `demo/index.html` con doble clic. No necesita servidor, internet ni `npm install`: RxJS viene en `demo/vendor/`.

## Qué muestra

Escribiendo «react» rápido, la versión imperativa hace 5 peticiones y deja en pantalla resultados de «r», porque las respuestas llegan en orden inverso. La reactiva hace 1 petición y deja «react». Escribiendo lento, ambas quedan correctas. Detalle y limitaciones en `entregables/reporte.pdf`.
