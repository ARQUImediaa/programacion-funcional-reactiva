
# Guion del video: programación funcional y reactiva

Duración objetivo: 9 a 10 minutos. Si la rúbrica pide menos, se recortan las partes marcadas con ✂️.
Lo que se muestra en pantalla está entre corchetes. Los cambios de voz son sugeridos: se pueden repartir como quiera el grupo.

## Antes de grabar

- Terminal en `demo/` con letra grande.
- Navegador con `index.html` abierto (doble clic, no necesita servidor ni internet).
- Presentación PDF abierta en pantalla completa: `entregables/presentacion.pdf`.
- Ensayar el botón «Escribir react rápido» una vez antes de grabar: el resultado es siempre el mismo porque la API falsa tiene latencias fijas.

## 1. Apertura (0:00 a 0:45)

[Lámina 1 y 2]

> Hola, somos [nombres]. En este video explicamos dos formas de programar que aparecen mucho cuando hablamos de arquitectura: la programación funcional y la programación reactiva. Primero vemos qué es cada una y después las probamos con un caso concreto: un buscador con autocompletado, escrito de dos maneras. Una imperativa, como la haríamos casi todos la primera vez, y otra reactiva. Vamos a ver que la primera tiene un fallo que no se nota hasta que la API tarda distinto de lo esperado.

## 2. Programación funcional (0:45 a 3:15)

[Lámina 3: idea central]

> La programación funcional se apoya en tres ideas. Una: funciones puras, que con la misma entrada devuelven siempre la misma salida y no cambian nada fuera de ellas. Dos: datos inmutables, que en vez de modificar un objeto se crea una copia con el cambio. Tres: composición, que consiste en armar programas grandes encadenando funciones pequeñas.

[Terminal: `npm run ejemplos`, ir bajando por las cinco secciones]

> Aquí lo vemos corriendo. En la sección 1, la función impura llamada dos veces con el mismo valor devuelve 10 y luego 20, porque guarda estado afuera. La pura devuelve 20 las dos veces.
>
> En la 2 calculamos el total de pedidos pagados. Arriba con un ciclo y una variable que va cambiando; abajo con filter, map y reduce. Mismo resultado, pero la segunda dice qué queremos y no cómo recorrerlo.
>
> En la 3, `mayorA(100000)` devuelve otra función. Eso es una función de orden superior. En la 4 componemos varias funciones con `pipe`, y en la 5 vemos que el objeto original no cambia y que intentar mutarlo lanza un error.

[Abrir `src/funcional.js`, mostrar `buscarEnCatalogo`]

> Esto es lo que vamos a usar en el caso de prueba: la búsqueda en sí es una función pura hecha con `pipe`. Filtra, ordena y limita, sin tocar el catálogo.

✂️ Si falta tiempo, saltar las secciones 3 y 5 de los ejemplos.

## 3. Programación reactiva (3:15 a 5:00)

[Lámina 6: un flujo de eventos en el tiempo]

> La programación reactiva trata los eventos como un flujo de datos que llega a lo largo del tiempo. Un clic, una tecla, un mensaje de Kafka o la respuesta de una API son valores que van apareciendo. En RxJS ese flujo se llama Observable y se transforma con operadores, igual que una lista se transforma con map y filter.

[Lámina 7: diagrama de canicas]

> Este dibujo se lee de izquierda a derecha, es el tiempo. Arriba, el usuario teclea r, e, a, c, t. `debounceTime` espera a que haya una pausa y deja pasar solo el último valor. `switchMap` lanza una petición por cada valor, pero si llega uno nuevo cancela la anterior. Por eso la pantalla nunca muestra una respuesta vieja.

[Lámina 8: cómo se complementan]

> Las dos ideas se llevan bien. Dentro de cada operador van funciones puras, como el `map` que limpia el texto. Lo reactivo maneja el tiempo y lo funcional maneja la transformación. Y en arquitectura esto es lo que sostiene a los sistemas dirigidos por eventos, como los que usamos con colas o con Kafka.

## 4. El caso de prueba (5:00 a 8:30)

[Lámina 9: el problema]

> El caso es el autocompletado. La API simulada tarda más cuando la consulta es corta, porque devuelve más resultados: «r» tarda 740 milisegundos y «react» 120. Si alguien escribe rápido, las respuestas llegan en orden inverso.

[Navegador: `index.html`. Pulsar «Escribir react rápido»]

> Una sola entrada alimenta las dos versiones. A la izquierda, la imperativa: una petición por tecla, y muestra lo que llegue. Mira el registro: pide r, re, rea, reac, react. Llega primero react, que es lo correcto, pero después llegan reac, rea, re y r, y cada una pisa a la anterior. Al final la pantalla muestra resultados de «r» cuando escribimos «react». Son cinco peticiones y un resultado equivocado.
>
> A la derecha, la reactiva. Una sola petición, la de «react», porque `debounceTime` esperó a que termináramos. Y el resultado coincide con lo escrito.

[Pulsar «Escribir react lento»]

> Ahora escribimos lento, 450 milisegundos por tecla. Aquí la imperativa sí queda bien: las respuestas alcanzan a llegar en orden. Es un hallazgo importante: el fallo depende del ritmo y de la red, por eso en desarrollo parece que todo funciona. La reactiva hace cinco peticiones, igual que la otra, pero cancela dos que seguían en vuelo, las de «r» y «re». Así que la ventaja aquí no es hacer menos peticiones, es que el resultado es correcto sin importar el ritmo.

[Escribir `error` a mano]

> Y si el servidor falla, `catchError` convierte el error en un estado de pantalla y el flujo sigue vivo. Si lo quitáramos, el primer error terminaría la suscripción y el buscador dejaría de responder.

[Terminal: `npm test`]

> Todo esto lo verificamos con 13 pruebas automáticas que usan un reloj simulado, así que no hay que esperar tiempos reales. Las pruebas incluyen una que documenta el fallo de la versión imperativa y otras que confirman el comportamiento de la reactiva.

## 5. Cuándo usarlo y cierre (8:30 a 9:30)

[Lámina 12: costos y cuándo no]

> Esto tiene costos. El debounce agrega 300 milisegundos antes de pedir algo. Los operadores cuestan aprenderse, y depurar una cadena de operadores es más difícil que poner un breakpoint en un ciclo. Para un formulario con un botón, lo reactivo sobra. Vale la pena cuando hay varios eventos asíncronos que se pisan: búsquedas, sockets, ubicación en tiempo real.

[Lámina 13: conclusiones]

> Para cerrar: lo funcional hace el código predecible y fácil de probar, lo reactivo hace manejable el tiempo y la concurrencia, y juntos dan una forma ordenada de resolver problemas que en estilo imperativo se llenan de banderas y casos especiales. Gracias.
