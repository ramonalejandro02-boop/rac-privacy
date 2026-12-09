# Paquete de contenido: diciembre 2026

Nueve piezas, cada una en un estilo visual distinto, listas para publicar. Abajo van el copy para cada red, las fuentes de los datos y cómo volver a generar cada pieza.

| # | Pieza | Formato | Estilo | Herramienta |
|---|---|---|---|---|
| 01 | **SPS: 1,100 toneladas** (denuncia) | Video vertical 9:16, 31 s, música + **voz en off continua en español latino** | Cortes rápidos al ritmo, textura de película, negro y naranja | Canvas + engine de *kinetic-cut-video* (tweenkit) |
| 02 | **Honduras en datos: remesas** | Video vertical 9:16, 32 s, con música | Infografía editorial animada (barras, waffle, dona) | Remotion (React) |
| 03 | **Empezá por tu cuadra** (motivación) | Video 4:5, 42 s, con música | Animación de monitos estilo póster | *stick-animation* (sticklore) |
| 04 | **Lo que tenés que saber de la basura en SPS** | Carrusel 4:5, 5 imágenes | Periódico / editorial | HTML + Playwright |
| 05 | **Sin criaderos, no hay dengue** (prevención) | Video vertical 9:16, 27 s, música + voz en off continua | Colores encendidos (índigo, amarillo, coral, turquesa) | Canvas + kinetic-cut + Kokoro |
| 08 | **¿Te pueden multar por parquearte frente a una casa?** (serie de convivencia) | Reel vertical 9:16, 40 s, música + voz en off, cierre con CONAFEPH | Institucional: blanco, azul marino y verde CONAFEPH (rojo solo para "sanción"), texto dentro de la zona segura de Reels, música bajita por debajo de la voz | Canvas + kinetic-cut + Kokoro |
| 09 | **¿Música alta del vecino a medianoche?** (serie de convivencia) | Reel vertical 9:16, 39.5 s, música bajita + voz en off, cierre con CONAFEPH | Institucional con más movimiento: barridos de color entre escenas, texto palabra por palabra, marcador, ondas de sonido al ritmo, líneas que se dibujan | Canvas + kinetic-cut + Kokoro |
| 07 | **¿Portón en la calle de tu colonia?** (serie educativa de convivencia) | Reel vertical 9:16, 45 s, música + voz en off, cierre con consultas y asesoría de CONAFEPH | Ilustración plana institucional con colores vivos (azul, verde, amarillo), Barlow Condensed | Canvas + kinetic-cut + Kokoro |
| 06 | **Sarampión: vacunarte es proteger a tu familia** (noticia + prevención) | Video vertical 9:16, 33 s, música + voz en off continua | Mismo estilo que el 05 | Canvas + kinetic-cut + Kokoro |

Los archivos finales están en `01-basura-sps/out.mp4`, `02-remesas/out.mp4`, `03-tu-cuadra/out.mp4`, `04-carrusel-sps/slide-1..5.png` `05-dengue/out.mp4` y `06-sarampion/out.mp4`.

---

## Copy para publicar

### 01 · SPS: 1,100 toneladas (Reels / TikTok / Shorts)
> 1,100 toneladas de basura al día. 🗑️ Cuatro ríos tapados. Y cuando llueve, el agua no tiene por dónde salir.
> La basura no desaparece: solo cambia de lugar. ¿Qué vas a hacer vos?
> 📌 Datos: La Prensa (2 jul y 7 ago 2026), Dsse.
> #SPSLimpia #SanPedroSula #Honduras #Basura #MedioAmbiente

**Gancho del primer comentario (fijado):** "¿Cuántos días lleva tu colonia sin que pase el camión? 👇"

### 05 · Dengue (Reels / TikTok / Facebook)
**Título:** Una pila destapada puede enfermar a tu familia
> Casi 13 mil casos de dengue en Honduras este año, y la mayoría son niños de 3 a 15 años. 🦟
> El zancudo nace en el agua estancada de tu casa. Cada semana: tapá, lavá, volteá y tirá.
> Si tenés fiebre, dolor de cabeza o dolor detrás de los ojos, andá al centro de salud. No te automediqués.
> 📌 Datos: Secretaría de Salud vía El Heraldo (3 nov 2026).
> #HondurasSinDengue #Dengue #Honduras #Salud #Prevención

### 09 · Música alta del vecino (Facebook / Reels)
**Título:** ¿Música a todo volumen a medianoche? 🔊
Alternativas: "Fiesta del vecino: ¿hasta qué hora?" · "Ruido a medianoche: esto dice la ley"
**Resumen educativo:** En diciembre hay fiestas y celebrar no es un delito. Pero la Ley de Policía y de Convivencia Social sanciona las reuniones ruidosas que molestan a los vecinos después de la medianoche, y en Tegucigalpa el escándalo público puede ser multado por la alcaldía (Plan de Arbitrios del Distrito Central). Lo recomendable es hablar primero con el vecino, con respeto. Si el ruido sigue en ese momento, se puede llamar al 911; para darle seguimiento, acudir a la alcaldía (justicia municipal o conciliación). El patronato puede ayudar a dialogar, pero no es una autoridad para sancionar.
**Texto corto:**
> 🔊 Celebrar no es delito, pero después de la medianoche el ruido que molesta a los vecinos sí puede sancionarse.
> Primero hablá con tu vecino. Si sigue, 911. Para seguimiento: alcaldía.
> ¿Tenés un caso parecido? Escribile a CONAFEPH para una consulta o asesoría.
> #CONAFEPH #Convivencia #Honduras #Diciembre

### 08 · Parqueo frente a tu casa (Facebook / Reels)
**Título:** ¿El carro del vecino frente a tu casa? Esto dice la regla (y no es lo que muchos creen)
**Resumen educativo:** Mucha gente cree que el espacio de la calle frente a su casa es suyo, pero la calle es pública. En Tegucigalpa, si en ese lugar se permite estacionar y no hay una restricción (por ejemplo, un bordillo amarillo), parquearse frente a una casa ajena no es infracción. Lo que sí puede sancionarse es bloquear la entrada o salida de un garaje: la autoridad puede multar o retirar el vehículo con grúa. También puede sancionarse poner conos, cadenas o pintar "parqueo privado" en la calle sin permiso municipal. Lo recomendable es hablar primero con el vecino y, si te bloquean la salida, llamar a tránsito o a la alcaldía.
**Texto corto:**
> 🚗 ¿Te parquean frente a la casa? Ojo: la calle es pública.
> Lo que sí se sanciona es bloquear tu garaje… y también poner conos o cadenas sin permiso.
> ¿Te ha pasado? Contanos 👇 ¿Tenés un caso parecido? Escribile a CONAFEPH para una consulta o asesoría.
> #CONAFEPH #Convivencia #Honduras #Patronatos

### 07 · Portones en las calles (Facebook / Reels)
**Título:** ¿Tu colonia puso portón en la calle? Unos dicen seguridad, otros dicen calle pública
**Resumen educativo:** Cerrar una calle con portón o pluma divide opiniones. Quienes lo instalan buscan seguridad: menos extraños y más control. Quienes se oponen recuerdan que la calle es un espacio público y que un portón cerrado puede atrasar ambulancias o bomberos. La respuesta depende de cada municipio: en San Pedro Sula la alcaldía ha retirado portones instalados sin permiso, y en Tegucigalpa ha autorizado circuitos de seguridad en algunos barrios con permiso y condiciones. Antes de cerrar una calle hay que consultar en la alcaldía. El patronato puede organizar a los vecinos y hacer la solicitud, pero no tiene facultad para autorizar el cierre.
**Texto corto:**
> ¿Portón en la calle: seguridad o calle cerrada? 🚧
> En muchas colonias es tema de pleito. Antes de cerrar, consultá en tu alcaldía: el patronato organiza y gestiona, pero no autoriza.
> ¿Vos estás a favor o en contra? 👇
> ¿Tenés un caso parecido? Escribile a CONAFEPH para una consulta o asesoría.
> #CONAFEPH #Convivencia #Honduras #Patronatos

### 06 · Sarampión (Reels / TikTok / Facebook)
**Título:** Sarampión en Honduras: 19 casos en 2026. ¿Tus hijos están vacunados?
> Salud confirma 19 casos de sarampión en 2026, y los más recientes están en La Ceiba. 💉
> Es uno de los virus más contagiosos: se transmite al toser, estornudar o hablar.
> La vacuna es gratis en el centro de salud. Revisá hoy la tarjeta de vacunas de tus hijos.
> 📌 Datos: Secretaría de Salud vía La Tribuna (1 dic 2026).
> #VacunateHonduras #Sarampión #Honduras #Salud #LaCeiba

### 02 · Remesas (Reels / TikTok / Facebook)
> En 2025 entraron a Honduras más de $12 mil millones en remesas. 💸 Más del doble que en 2020.
> Detrás de cada envío hay alguien que se tuvo que ir. ¿Qué haría falta para quedarse?
> 📌 Fuente: Banco Central de Honduras (BCH), vía La Prensa y El Heraldo.
> #HondurasEnDatos #Remesas #Honduras #Migración #Economía

### 03 · Empezá por tu cuadra (Facebook / Instagram feed)
> Todo cambio empieza con una persona… y una bolsa. 💪
> Etiquetá a ese vecino con el que empezarías.
> #HondurasSePuede #SPSLimpia #Comunidad #Honduras

### 04 · Carrusel (Instagram / Facebook)
> Lo que tenés que saber de la basura en San Pedro Sula, con datos y sin rodeos. 🧵 Deslizá →
> Guardalo y compartilo con tu colonia.
> #SPSLimpia #SanPedroSula #Honduras

**Calendario sugerido:** lunes, carrusel 04 · miércoles, video 01 · viernes, video 02 · domingo, video 03 (el tono positivo funciona bien en fin de semana).

---

## Fuentes de los datos
- Ruido: [El Heraldo, 18 ago 2026 (Plan de Arbitrios del DC y art. 153 de la Ley de Policía y de Convivencia Social)](https://www.elheraldo.hn/tegucigalpa/multa-escandalo-publico-distrito-central-FA31755527), [Tu Nota, 24 nov 2026 (diciembre, 911, Gestión Ambiental AMDC)](https://www.tunota.com/honduras-hoy/puede-tu-vecino-poner-musica-todo-volumen-diciembre-horario-que-hacer-2026-11-24), [Tu Nota, 19 sep 2026 (diálogo, 911, justicia municipal y conciliación)](https://www.tunota.com/honduras-hoy/tu-vecino-hace-ruido-madrugada-esta-es-la-hora-limite-honduras-2026-09-19), [La Prensa, 7 ago 2026 (SPS: mediación y conciliación)](https://www.laprensa.hn/sanpedro/resolver-problemas-con-vecinos-denuncias-san-pedro-sula-LH31509165). Las fuentes no coinciden en montos; el video no cita cifras.
- Parqueo: [Tu Nota, 25 ago 2026 (reglas del Distrito Central)](https://www.tunota.com/honduras-hoy/puede-estacionarse-frente-casa-leyes-2026-08-25), [La Prensa, 20 jul 2025 (DNVT, San Pedro Sula: salidas de garaje)](https://www.laprensa.hn/sanpedro/dnvt-operativos-parqueo-indebido-san-pedro-sula-GF26672040), [El Mundo (Distrito Central)](https://elmundo.hn/estacionar-frente-a-una-casa-no-siempre-es-ilegal/), [El Heraldo, 10 abr 2024](https://www.elheraldo.hn/tegucigalpa/que-hago-si-un-vehiculo-obstruye-la-salida-de-mi-estacionamiento-BO18526142). Las fuentes no coinciden en el artículo exacto ni en quién retira el vehículo; por eso el video no cita montos ni artículos.
- Portones: [Tiempo, 6 may 2026 (colonia Zerón, SPS)](https://tiempo.hn/san-pedro-sula/2026/05/06/alcaldia-reabre-calles-colonia-zeron-vecinos-cierran-nuevamente/), [La Prensa (colonia Universidad, SPS)](https://www.laprensa.hn/honduras/derriban-portones-en-colonia-universidad-de-san-pedro-sula-NTLP787802), [El Heraldo (circuitos de seguridad autorizados, Tegucigalpa)](https://www.elheraldo.hn/tegucigalpa/honduras-la-capital-tiene-203-barrios-con-circuito-de-seguridad-autorizado-DF9106731). Las notas de Tegucigalpa son de años anteriores; conviene confirmar el reglamento vigente con la AMDC.
- Sarampión 2026: 19 casos confirmados, los 3 más recientes en La Ceiba: [La Tribuna, 1 dic 2026](https://www.latribuna.hn/2026/12/01/salud-confirma-tres-nuevos-casos-de-sarampion-en-la-ceiba-y-cifra-sube-a-19/). "9 de cada 10 contactos cercanos sin vacunar": dato general de contagiosidad del sarampión (OMS/CDC).
- Dengue 2026: 12,995 casos hasta la semana 43, sobre todo niños de 3 a 15 años; síntomas y eliminación de criaderos: [El Heraldo, 3 nov 2026](https://www.elheraldo.hn/honduras/salud-registra-casi-13-000-casos-dengue-en-lo-que-va-del-2026-honduras-DH32532089)
- 1,100 t/día, 4 ríos tapados, riesgos de inundación y salud: [La Prensa, 7 ago 2026](https://www.laprensa.hn/sanpedro/basura-rios-san-pedro-sula-riesgo-inundaciones-JH31630889)
- "Más de una semana" sin recolección (La Unión, La Paz, Satélite): [La Prensa, 2 jul 2026](https://www.laprensa.hn/sanpedro/basura-invade-calles-mercados-colonias-san-pedro-sula-GI31283995)
- Remesas 2025, $12,212 millones y +25.3 % (cifra del BCH de enero 2026): [Revista E&N](https://www.revistaeyn.com/finanzas/remesas-a-honduras-en-2025-totalizaron-us-12212-millones-un-253-mas-GH28942242), [La Tribuna](https://www.latribuna.hn/2026/01/06/ingreso-de-remesas-en-2025-ascendio-a-12211-millones/)
- 3.06 millones de receptores y 86.9 % usado en gastos básicos: [El Heraldo, 8 jul 2026](https://www.elheraldo.hn/economia/remesas-honduras-2026-hondurenos-migrantes-IF31347807)
- Serie 2020–2024 (5.7 / 7.4 / 8.7 / 9.2 / 9.7 mil millones): notas de La Prensa y El Heraldo con cifras del BCH, redondeadas.

**Ojo con estos puntos:**
- **Remesas 2025.** El BCH también publicó 11,904 millones en otro informe, del 8 jul 2026, así que la cifra fue revisada. En el video uso 12,212 y lo marco como "cifra preliminar". Si prefieren la cifra revisada, se cambia en una línea.
- **"Casi 1 de cada 3".** Es un cálculo propio: 3.06 millones de receptores sobre unos 10 millones de habitantes.
- **Mapa de ríos.** Es un esquema ilustrativo y no muestra la geografía real; así lo dice el video.

---

## Voz en off (videos 01, 05 y 06)
- Voz neuronal **Kokoro `em_alex`** (masculina), con fonética de **español latinoamericano (es-419, con seseo)**. Se genera sin conexión y tiene licencia Apache-2.0. Reemplaza a la voz anterior (Piper), que sonaba robótica.
- **Narración continua:** el guion es un solo texto corrido, sin muletillas ni pausas dramáticas, y los silencios entre frases quedan en unos 0.15 s. El guion está en `01-basura-sps/vo/guion.txt`.
- **Cortes sincronizados con la voz:** cada toma cambia en la primera palabra de su frase, a partir de los tiempos de cada palabra en `vo/words.json`. También coinciden con la voz las hojas del calendario (cada "día"), los nombres de los ríos, la ola en "se inunda", las tarjetas (zancudos, ratas, dengue, mal olor) y las palomitas de cada acción.
- **Verificación:** transcribí la voz con Whisper y todas las palabras salen bien. Volumen final: unos -16 LUFS; la música baja sola cuando habla la voz.
- **Voz femenina:** también está `ef_dora`. Se genera con `python3 vo/generar_voz.py <carpeta_modelo> ef_dora`; después hay que actualizar los cortes (`C` en `index.html` y `audio.py`) con el nuevo `words.json`.

## Cómo volver a generar o editar
- **01:** editar `01-basura-sps/index.html` (tomas) y `audio.py` (música), y luego `python3 <skill>/scripts/build.py 01-basura-sps render --force`.
- **02:** editar `02-remesas/src/Remesas.tsx`, y luego `npx remotion render src/index.ts Remesas out.mp4 --browser-executable=<chrome-headless-shell>`. La música está en `music.py` → `public/audio.wav`.
- **03:** editar `03-tu-cuadra/storyboard.json`, luego `render.py animate` → `animation.html`, después `node record.mjs` y ffmpeg.
- **04:** editar `04-carrusel-sps/carrusel.html` y luego `node shoot.mjs`.

## Otras herramientas de gráficos y motion disponibles (para variar estilos)
- **amCharts 5:** mapas de Honduras por departamento y gráficos interactivos.
- **dataink / dataviz:** infografías estáticas.
- **tweenkit animation-html:** explicadores paso a paso (por ejemplo, "¿A dónde va tu basura?").
- **icons8 motion:** iconos animados. Requiere autorizar el conector.
- **Poppify / creative-claw / cellcog:** reels con voz en off y video con IA. Requieren autorizar el conector.
- **codesign:** plantillas de marca y adaptación de tamaños.

## Regla de audio (todos los videos)

La música va bajita y siempre por debajo de la voz: unos 16 dB menos que la voz antes del ducking, y baja todavía más cuando habla el narrador. Se mide con `ffmpeg -af ebur128` antes de entregar.

## Regla de entrega (todos los videos)

Cada vez que se entrega un video, se acompaña de un título llamativo para publicarlo en redes: corto (unas 6 a 8 palabras) y sin pedir interacción (nada de "contanos", "comentá" o "¿te ha pasado?").

- 09 · Ruido: **¿Música a todo volumen a medianoche? 🔊**
- 08 · Parqueo: **¿Multa por parquear frente a una casa? 🚗** — alternativas: "La calle frente a tu casa no es tuya" · "¿Te bloquean el garaje? Esto dice la norma"
