---
name: video-presentaciones
description: Producir videos de presentación (MP4 narrado con subtítulos) y presentaciones (PDF de diapositivas) a partir de documentos de un proyecto, con Remotion + edge-tts ("video como código"). Usar cuando Bernardo pida un video, demo, explainer, pitch o presentación de un proyecto, propuesta o producto.
---

# Videos y presentaciones con "video como código"

Método probado en un video comercial (noviembre de 2026) y en tres videos propios (diciembre de 2026). Esta carpeta es autosuficiente: trae la plantilla con todos sus scripts.

## Cuándo usarla

- "Hazme un video / presentación / demo / pitch de <proyecto o carpeta>".
- Hay documentos fuente (specs, diseños, README, actas, diagramas) o una app que mostrar.
- Si solo piden un **deck para editar o compartir** (sin video), prefiere el tipo Slides del Artifact tool (exporta PPTX/PDF). Esta skill da PDF como subproducto del video.

## Reglas de Bernardo

- **Primero el guion.** Mostrárselo y esperar su OK antes de generar la voz. Si cambia el texto, vuelve a aprobarlo.
- **Portada narrada:** título, subtítulo y su nombre, legibles desde el primer fotograma (es también la miniatura).
- **Escenas dinámicas:** varias tomas con transiciones por escena, no diapositivas quietas.
- **Explicación fluida:** cada escena enlaza con la anterior, sin saltos abruptos.
- **Sin logos de terceros:** solo nombres en texto e iconos genéricos.
- **Solo datos ficticios** en pantalla y en la narración.
- **Voz:** es-MX-JorgeNeural (los dos videos más recientes) o es-MX-DaliaNeural, a -3 %.

## Recursos

Todo está en esta carpeta. Las rutas son relativas a la de este SKILL.md.

- **Plantilla:** `plantilla/`. Leer su `README.md` antes de empezar: manda sobre esta skill en detalles de comandos. No se trabaja dentro de ella: se copia (ver paso 4).
  - Todo el contenido en `contenido/guion.json` (meta: título, voz, velocidad, resolución; tema: colores, fuentes, logo; escenas). Varios guiones por repo con `--guion`.
  - 13 tipos de escena en `src/escenas/`: portada, cifra, puntos, flujo, arquitectura (capas contiguas), comparacion, tarjetas, checklist, cita, imagen (zoom), recorrido (app con capturas reales), dibujo (a medida) y cierre. Las animaciones se anclan a la voz con el campo `cuando`. Modo sin voz disponible.
  - **Para escenas dinámicas:** tipo `dibujo`, con las piezas de `src/componentes/Piezas.tsx` (tomas, personas, robot, hojas, iconos…) combinadas en `src/escenas/Dibujos.tsx`. El dibujo que trae es un ejemplo: reemplazarlo por el del video.
  - **Para mostrar una app:** tipo `recorrido`, con capturas de `captura/tomas.mjs` (Playwright).
  - Comandos: `npm run audio` (voz + subtítulos) · `studio` · `revisar` (fotogramas rápidos) · `video` (MP4) · `video:vertical` (1080x1920) · `video:ligero` (copia liviana) · `presentacion` (PDF, 1 diapositiva por escena) · `presentacion:png` · `capturas` · `tomas` · `typecheck`.
  - Ejemplos ficticios: `contenido/guion.json` ("Nimbo", 1920x1080), `contenido/ejemplos/escenas-dinamicas.json` (4:5, 24 s) y `contenido/ejemplos/todos-los-tipos.json` (catálogo sin voz).
  - En PowerShell usar los atajos `video:vertical` / `presentacion:png`, porque el `--` de npm puede perderse; o llamar al script directo: `node scripts/video.mjs --guion=...`.

## Flujo (7 pasos)

1. **Leer la fuente**: resumen ejecutivo / acta primero, luego diseños. Sacar problema, solución, cómo funciona, arquitectura, diferenciales, alcance y próximos pasos.
2. **Decisiones de Bernardo:** audiencia (cliente → tono comercial / equipo interno / redes) y voz (edge-tts gratis recomendado / ElevenLabs pago / sin voz). Preguntar solo eso; el resto con valores por defecto.
3. **Guion** en Markdown: tabla `# | escena (visual) | narración`. Objetivo ~2:00–2:30 (≈ 110–130 s de voz ≈ 280–330 palabras). Sin jerga interna (IDs tipo F-XX, NG-XXX, OI-XX). **Esperar su OK.**
4. **Proyecto del video:** carpeta nueva **fuera** de la carpeta fuente (no tocar entregables) y de esta skill. Copiar el contenido de `plantilla/`, `git init`, y guardar el guion aprobado en `docs/guion.md`. Instalar según el README (`npm install`, `.venv` y `requirements.txt`).
   ```powershell
   Copy-Item -Recurse <carpeta de esta skill>\plantilla C:\dev\personal\video-<nombre>
   ```
5. **Producir:** pasar el guion a `contenido/guion.json`, dibujar las escenas, `npm run audio`, `npm run revisar`, corregir y `npm run video` (y `npm run presentacion` si pide PDF). Recrear los diagramas en React si el original trae iconos de marcas o IDs internos.
   - Si se delega en un worker de Orca, el encargo incluye: ruta de la fuente (solo lectura), guion aprobado, audiencia, voz, salidas, las reglas de Bernardo, y reportar ruta del MP4, duración, voz, capturas y desviaciones del guion.
6. **Revisar** el resultado: ver las imágenes de `out/revision/` o 2–4 capturas (no solo confiar en el reporte) y comprobar que existe el MP4.
7. **Aprobación:** entregar video y capturas con "¿Apruebas o quieres cambios?".

## Detalles técnicos que funcionaron

- **Remotion 4** (React/TS), `Series` de escenas, barra de progreso, fondo con gradiente sutil.
- **Duración guiada por el audio:** `calculateMetadata` mide cada MP3 (mediabunny) y fija la duración de cada escena; cambiar el texto re-sincroniza solo.
- **edge-tts** en `.venv` local (`edge-tts==7.3.1`), un MP3 por escena, `boundary="WordBoundary"` para tiempos por palabra → subtítulos quemados de ≤74 caracteres, cortados en puntuación.
- **Animaciones ancladas a frases**: `marca(escena, 'frase')` devuelve el fotograma en que se dice esa frase; si se cambia la frase, el render falla avisando cuál.
- **Render:** H.264 + AAC, 1920x1080, 30 fps (~14 MB por 2 min). Remotion trae su FFmpeg y su navegador; no hace falta instalar nada global.
- **Capturas:** `npx remotion still <Composicion> out.png --frame=<n>`.
- **Capturas de páginas web en móvil:** Chrome headless no baja de ~500 px de ancho; para 390 px usar una página con `<iframe style="width:390px">` (si no, aparecen falsos desbordamientos).

## Cuidados

- **Privacidad:** edge-tts y ElevenLabs reciben el texto de la narración: solo el guion, nunca datos sensibles del cliente.
- **Licencia de Remotion:** gratis para personas y empresas de hasta 3 empleados; más grandes necesitan licencia (https://www.remotion.dev/docs/license). Avisar a Bernardo si el video es comercial.
- **Nadie escucha la voz por el worker:** pedir a Bernardo que revise la pronunciación de siglas y marcas (AWS, S3, GoAnywhere, backoffice).
- **Contenido en borrador:** si la fuente no está aprobada por el cliente, decirlo al entregar.
- Música solo si es libre de derechos y está identificada; si no, sin música.

## Repos y descargas

Verificados el 2026-12-03 (estrellas aprox.).

**Núcleo (lo que usa la plantilla)**
| Herramienta | Repo / descarga | Licencia | Uso |
|---|---|---|---|
| Remotion | https://github.com/remotion-dev/remotion · https://www.remotion.dev | Propia (gratis ≤3 empleados) | Video con React y render a MP4 |
| Skill oficial de Remotion | https://github.com/remotion-dev/skills — `npx skills add remotion-dev/skills` | — | Buenas prácticas para el agente |
| edge-tts | https://github.com/rany2/edge-tts — `pip install edge-tts` | LGPL/GPL | Voz neuronal gratis (Microsoft) |
| Mediabunny | https://github.com/Vanilagy/mediabunny | MPL-2.0 | Medir duración de audios en el navegador |
| Node.js 18+ | https://nodejs.org | MIT | Ejecutar Remotion |
| pdf-lib | https://github.com/Hopding/pdf-lib | MIT | Armar el PDF de diapositivas |
| Python 3.9+ | https://www.python.org/downloads/ | PSF | Ejecutar edge-tts |

**Alternativas de motor de video**
| Herramienta | Repo | Licencia | Cuándo |
|---|---|---|---|
| HyperFrames (HeyGen) | https://github.com/heygen-com/hyperframes — `npx skills add heygen-com/hyperframes` | Apache-2.0 | Video desde HTML/CSS; sin el costo de licencia de Remotion |
| Revideo | https://github.com/midrender/revideo | MIT | Video con TypeScript, MIT para empresas |

**Voz y audio**
| Herramienta | Repo | Licencia | Cuándo |
|---|---|---|---|
| ElevenLabs MCP | https://github.com/elevenlabs/elevenlabs-mcp | MIT | Voz premium (pago) |
| Kokoro-82M | https://github.com/hexgrad/kokoro | Apache-2.0 | TTS local, sin enviar texto afuera |
| faster-whisper | https://github.com/SYSTRAN/faster-whisper | MIT | Subtítulos a partir de una voz grabada |
| Pedalboard (Spotify) | https://github.com/spotify/pedalboard | GPL-3.0 | Ecualizar/comprimir una locución grabada |
| RNNoise | https://github.com/xiph/rnnoise | BSD-3 | Quitar ruido de micrófono |

**Captura y diagramas**
| Herramienta | Repo | Licencia | Cuándo |
|---|---|---|---|
| Playwright | https://github.com/microsoft/playwright | Apache-2.0 | Grabar/capturar una app web para mostrarla |
| shot-scraper | https://github.com/simonw/shot-scraper | Apache-2.0 | Capturas y videos de páginas por CLI |
| OBS Studio | https://github.com/obsproject/obs-studio · https://obsproject.com | GPL-2.0 | Grabar una demo con voz real |
| draw.io desktop | https://github.com/jgraph/drawio-desktop | GPL-3.0 | Exportar .drawio a PNG/SVG (`drawio -x -f png`) |
| Mermaid CLI | https://github.com/mermaid-js/mermaid-cli | MIT | Diagramas desde texto |

**Presentaciones (sin video)**
| Herramienta | Repo | Licencia | Cuándo |
|---|---|---|---|
| Slidev | https://github.com/slidevjs/slidev | MIT | Decks en Markdown para devs, export PDF/PPTX |
| reveal.js | https://github.com/hakimel/reveal.js | MIT | Presentación HTML |
| Marp CLI | https://github.com/marp-team/marp-cli | MIT | Markdown → PDF/PPTX rápido |

**Post-producción**
| Herramienta | Repo | Licencia | Cuándo |
|---|---|---|---|
| FFmpeg | https://github.com/FFmpeg/FFmpeg · https://ffmpeg.org | LGPL/GPL | Unir, recortar, convertir |
| HandBrake | https://github.com/HandBrake/HandBrake · https://handbrake.fr | GPL-2.0 | Comprimir para enviar |
| OpenCut | https://github.com/OpenCut-app/OpenCut | MIT | Retoques manuales en línea de tiempo |
