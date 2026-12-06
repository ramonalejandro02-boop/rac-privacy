# Puntuación de viralidad, título y descripción de cada clip

Claude puntúa cada clip **después de verlo**: lee el texto de la ficha (`fichas.py <carpeta> --pendientes`), mira 2-3 fotogramas
(`ffmpeg -ss 1 -i clip.mp4 -frames:v 1 f.png`) y lo guarda con `fichas.py <clip.mp4> --viral … --porque … --titulo … --descripcion … --hashtags …`.
Es una estimación honesta para ordenar qué publicar primero, **no una promesa de visitas**.

## La nota (0-100): seis cosas
| Qué se mira | Puntos | Pregunta |
|---|---|---|
| Gancho | 25 | ¿Los 2 primeros segundos enganchan (grito, frase fuerte, algo raro en pantalla)? |
| Se entiende solo | 20 | ¿Alguien que no ve el directo lo entiende sin contexto? |
| Emoción | 20 | ¿Hace reír, sorprende, da tensión o rabia? (risas en el chat y en la voz cuentan) |
| Remate | 15 | ¿Acaba en un pago claro (reacción, caída, frase final) y no a medias? |
| Ritmo y duración | 10 | ¿Sin huecos? ¿La duración es la que pide la historia (15-40 s lo normal, hasta 2 min si se sostiene)? |
| Tema del momento | 10 | ¿GTA 6 o algo de lo que se habla ahora? ¿Streamer conocido? |

Guía: **80-100** publicar ya · **60-79** bueno, mejorable (título, corte) · **40-59** solo si faltan clips · **< 40** descartar.
`--porque`: una frase con lo mejor y lo que falla («gancho fuerte y remate claro; el principio necesita contexto»).

## Título (gancho)
- 3-8 palabras, en mayúsculas en el clip (`--titulo` de clip.py) y normal en la ficha. Lo que pasa o lo que se dice, no «clip gracioso».
- Ejemplos: «Atropella un jabalí en GTA 6» · «¡Que no es un submarino!» · «Le pillan con 84 policías».

## Descripción
2-3 frases cortas: qué pasa + una pregunta o llamada a comentar + **crédito obligatorio** («🎥 Clip: @canal en YouTube/Twitch») +
4-6 hashtags (`#gta6 #gtavi #clips #streamer` + el del canal o el tema). Sin destripes de la historia.
