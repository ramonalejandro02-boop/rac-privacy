# Guía para los guiones de voz en off

Indicación del cliente: **el guion debe aportar valor, no narrar lo obvio ni describir lo que ya se ve en pantalla.**

## Reglas

- No describir la acción visible ("aquí estamos quitando el óxido", "usamos el martillo").
  La imagen ya lo muestra.
- Cada frase debe dar algo que la imagen no da:
  - **El porqué:** la causa, la consecuencia, el riesgo de no hacerlo.
  - **Un dato o criterio técnico:** cómo saber que está bien hecho, un error común, una norma o buena práctica.
  - **El costo o beneficio:** qué se evita, cuánto dura, qué pasa si se omite.
  - **Un consejo práctico** que el espectador pueda aplicar.
- Gancho en los primeros 2 segundos: una idea que genere curiosidad o rompa una creencia, no un título genérico.
- Cierre con una idea memorable o una llamada a la acción, no un resumen de lo que se vio.
- Solo afirmaciones verificables. Si un dato no es seguro, se formula como buena práctica general, sin cifras inventadas.
- Los motion graphics refuerzan el dato o el concepto (esquemas, comparaciones, cifras), no rotulan lo evidente.

## Ejemplo

| Narra lo obvio (evitar) | Aporta valor (usar) |
|---|---|
| "Usamos el martillo de agujas para quitar el óxido." | "Pintar encima del óxido no lo detiene: sigue avanzando por debajo y la pintura nueva falla mucho antes." |
| "Ahora la superficie está limpia." | "Si queda óxido suelto, polvo o grasa, el primer no se adhiere y todo el trabajo se pierde." |

# Zona segura (Facebook Reels, 1080×1920)

Medida en una captura real ya publicada. Facebook tapa o recorta:

- **Arriba, y 0–250:** barra del celular, flecha, lupa y perfil.
- **Abajo, desde y = 1680:** nombre de la cuenta y texto de la publicación.
- **Derecha, x > 900 entre y 1240 y 1680:** botones de me gusta, comentar, compartir y guardar.
- **Lados, unos 60–70 px por lado:** Facebook ajusta el video al alto de la pantalla y recorta las orillas.

Reglas para los próximos videos:

- Todo lo importante (textos, subtítulos, etiquetas, objetos clave) va dentro de **x 80–1000, y 260–1670**.
- En la franja **y 1240–1670**, nada pasa de **x = 900**.
- **Subtítulos a y ≈ 1420**, con un ancho que no llegue a los botones de la derecha (aprox. x 100–880).
- Las tarjetas y los títulos de arriba empiezan en y ≥ 270. Los indicadores pequeños (velocidad, etc.) no van pegados a la orilla derecha.

# Preferencias de estilo (indicaciones del cliente)

- **Audio limpio, sin saturar:** pocos efectos de sonido. Nada de "whoosh" en cada corte; solo en uno o dos momentos clave, y bajito. La voz siempre manda.
- **Más animación al explicar:** mientras la voz explica, la pantalla se mueve: elementos que entran, se construyen, cambian, se mueven en cámara, contadores y flechas que avanzan. Nada de gráficos estáticos que solo aparecen.
- **Sin muletillas en la voz en off:** nada de "mira", "ojo", "y listo", "pues", "bueno", "o sea", "la verdad", "básicamente". Frases directas.
- **Colores más encendidos:** más saturación y contraste en el video, y una paleta de gráficos más viva (naranja intenso, verde y azul brillantes, fondos con color en vez de casi negros).

# Criterio de fondo: transmitir un mensaje que conecte

Indicación del cliente para todos sus videos. No cambia estilo ni plantillas; es el criterio para decidir.

1. **Una sola idea por video.** Antes de editar: en una frase, ¿qué debe sentir o pensar quien lo ve?
2. **El gancho conecta, no solo sorprende.** En 1-3 s nombra la situación o el deseo de quien mira; la emoción y la urgencia retienen.
3. **Emoción que activa:** asombro, entusiasmo, incluso preocupación. Se comparte lo que hace quedar bien a quien lo comparte.
4. **Los datos sirven dentro de una historia**, no sueltos.
5. **Personas y situaciones reales** con quien identificarse; estructuras antes → después, problema → solución, «esto es para ti si…».
6. **Verdad:** nada exagerado ni inventado; si es ejemplo o cifra aproximada, se dice.
7. **Medir lo que conecta:** retención, guardados, compartidos y comentarios, más que los me gusta.

Pregunta antes de entregar: ¿qué siente la persona al terminar de verlo, y por qué lo compartiría?

# Portada dentro del video (todos los videos)

- Portada estilo miniatura de YouTube en 9:16 (1080×1920): 3-5 palabras enormes, mucho contraste, que nombren la situación o el deseo de quien mira o despierten curiosidad; si se puede, una persona o personaje con expresión y un solo elemento visual fuerte. Dentro de la zona segura de Facebook.
- Va como **primer cuadro del video**: ~0.3 s y fundido rápido hacia el gancho (así la plataforma la toma como miniatura).
- También incrustada en el MP4 como miniatura (`attached_pic` con ffmpeg).
- Antes de entregar: comprobar que el primer cuadro es la portada y que tras el fundido el video arranca bien. No se manda aparte.

# Reglas para Meta (Facebook/Instagram), para todos los videos

1. **Apertura:** pregunta intrigante o dato sorprendente en los primeros segundos (retención inicial).
2. **Título:** claro y provocador, que invite a hacer clic.
3. **Narración original:** aporta explicaciones nuevas; Meta desincentiva el contenido no original.
4. **Ritmo ágil:** la plataforma valora la retención.
5. **Cierre:** invita a reflexionar o interactuar de forma genuina, sin llamadas artificiales («dale like», «comenta YA»).
