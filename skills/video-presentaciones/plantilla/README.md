# Plantilla de videos y presentaciones

Plantilla para producir, a partir de **un solo archivo JSON**, un video de presentación con voz y
subtítulos (MP4) y sus diapositivas (PDF). Usa [Remotion](https://www.remotion.dev) (React/TypeScript)
para la imagen y [edge-tts](https://github.com/rany2/edge-tts) para la voz.

| | | |
|---|---|---|
| ![Portada](docs/capturas/01_4s.png) | ![Cifra](docs/capturas/02_15s.png) | ![Flujo](docs/capturas/03_29s.png) |

- Todo el contenido vive en `contenido/guion.json`: metadatos, tema (colores, fuentes, logo) y escenas.
- 13 tipos de escena: 11 se configuran por completo desde el JSON, `recorrido` muestra una app con
  capturas reales y `dibujo` sirve para escenas a medida con varias tomas.
- Las animaciones se sincronizan con la voz: cada elemento puede aparecer justo cuando se dice una frase.
- Dos salidas: `out/video.mp4` (horizontal o vertical) y `out/presentacion.pdf` (una diapositiva por escena).
- Modo sin voz: solo texto y duraciones fijas, sin enviar nada a ningún servicio.

## Requisitos

- **Node.js 18 o superior** (probado con Node 22).
- **Python 3.9 o superior**, solo para generar la voz. `edge-tts` se instala en un entorno local
  (`.venv`) dentro del proyecto.
- Conexión a internet para la voz (edge-tts) y, si usas una fuente distinta de Inter, para descargarla
  de Google Fonts al renderizar.
- No hace falta instalar nada de forma global ni tener permisos de administrador. La primera vez,
  Remotion descarga su propio navegador (Chrome Headless Shell, ~130 MB) dentro de `node_modules`.

## Instalación

```powershell
npm install
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
```

En macOS o Linux: `python3 -m venv .venv` y `.venv/bin/python -m pip install -r requirements.txt`.

Opcional, si trabajas con un agente de código (queda en `.agents/`, ignorado por git):

```powershell
npx skills add remotion-dev/skills
```

El proyecto ya incluye un ejemplo (un producto ficticio, «Nimbo») con su audio, así que puedes
comprobar la instalación de inmediato con `npm run video` y `npm run presentacion`.

## Flujo de trabajo

1. **Escribe el guion.** Decide las escenas y qué dirá la voz en cada una. Frases cortas; una idea
   por escena.
2. **Pásalo al JSON.** Edita `contenido/guion.json`: elige un `tipo` para cada escena y llena sus
   campos (ver [Tipos de escena](#tipos-de-escena)). Las imágenes y el logo van en `public/`.
3. **Genera la voz:** `npm run audio`. Crea un MP3 por escena en `public/audio/` y
   `contenido/narracion.json` con el tiempo de cada palabra y los subtítulos. Solo regenera las
   escenas cuyo texto cambió.
4. **Revisa en vivo:** `npm run studio`. Abre Remotion Studio con las composiciones `Presentacion`
   (el video) y `Diapositivas`. Los cambios en el JSON se ven al instante.
5. **Exporta:** `npm run video` y `npm run presentacion`.

Si cambias el texto de una escena y no vuelves a generar el audio, esa escena se muestra sin voz
(con tiempos estimados) y la consola avisa; nunca queda un audio desfasado.

## Comandos

| Comando | Resultado |
|---|---|
| `npm run audio` | Voz y subtítulos (`public/audio/*.mp3`, `contenido/narracion.json`) |
| `npm run studio` | Vista previa interactiva |
| `npm run video` | `out/video.mp4` (1920×1080 por defecto) |
| `npm run video:vertical` | `out/video-vertical.mp4` (1080×1920) |
| `npm run presentacion` | `out/presentacion.pdf`: el fotograma final de cada escena, sin subtítulos |
| `npm run presentacion:png` | Lo mismo y además los PNG sueltos en `out/diapositivas/` |
| `npm run capturas` | Fotogramas del video (con subtítulos) en `docs/capturas/` |
| `npm run video:ligero` | Copia más liviana de un video ya generado (`out/video-ligero.mp4`) |
| `npm run revisar` | Un fotograma pequeño cada 2 s en `out/revision/`, sin renderizar el video (`--cada=N`) |
| `npm run tomas` | Capturas de una app web con Playwright, para la escena `recorrido` |
| `npm run typecheck` | Revisión de tipos |

Opciones (después de `--`):

| Opción | Sirve en | Efecto |
|---|---|---|
| `--vertical` / `--horizontal` | video, presentacion, capturas | Fuerza el formato |
| `--sin-voz` | video, presentacion, capturas | Ignora los audios y usa duraciones fijas |
| `--guion=ruta.json` | todos | Usa otro guion (ver abajo) |
| `--png` | presentacion | Conserva los PNG sueltos |
| `--segundos=4,15,29` / `--cantidad=5` | capturas | Qué fotogramas capturar |
| `--voz=…` / `--velocidad=+5%` / `--forzar` | audio | Cambia la voz o regenera todo |

```powershell
npm run video -- --vertical --sin-voz
npm run presentacion -- --guion=contenido/ejemplos/todos-los-tipos.json
```

**Varios videos en el mismo repo.** Cada guion es un JSON. Con `--guion=contenido/otro.json` la
narración se guarda en `contenido/otro.narracion.json`, los audios en `public/audio/otro/` y las
salidas llevan el sufijo `-otro`. Hay dos ejemplos: `contenido/ejemplos/todos-los-tipos.json` es un
catálogo sin voz y con otro tema, para copiar y pegar; `contenido/ejemplos/escenas-dinamicas.json` es
un video corto en formato 4:5 hecho con escenas `dibujo`.

## El archivo de contenido

```jsonc
{
  "meta": {
    "titulo": "Nimbo",                 // título del video y del PDF
    "cliente": "Demo de la plantilla", // opcional; etiqueta de la portada
    "idioma": "es-MX",                 // formato de números
    "voz": "es-MX-DaliaNeural",        // voz de edge-tts
    "velocidad": "-8%",                // velocidad de la voz
    "sinVoz": false,                   // true = sin TTS
    "subtitulos": true,                // false = no quemar subtítulos
    "resolucion": {"ancho": 1920, "alto": 1080},
    "fps": 30
  },
  "tema": {
    "colores": {"fondo": "#0A1628", "acento": "#39C6B5" /* … */},
    "fuentes": {"titulos": "Sora", "texto": "Inter"}, // cualquier familia de Google Fonts
    "logo": "demo/logo.svg"                           // opcional, dentro de public/
  },
  "escenas": [ /* … */ ]
}
```

Colores del tema: `fondo`, `fondo2`, `panel`, `panelClaro`, `borde`, `texto`, `tenue`, `acento`,
`azul`, `ambar`, `rojo`, `verde`. Los que no definas usan el valor predeterminado. Puedes agregar
colores propios y usarlos por nombre en cualquier campo `tono`.

Las escenas se maquetan sobre un lienzo de 1920×1080 (o 1080×1920) y se escalan a la resolución
indicada, así que 1280×720 o 3840×2160 funcionan sin tocar nada más.

### Campos comunes de una escena

| Campo | Descripción |
|---|---|
| `id` | Identificador único (da nombre al MP3) |
| `tipo` | Uno de los tipos de la tabla siguiente |
| `titulo` | Encabezado numerado. Si se omite, la escena no lleva encabezado |
| `narracion` | Lo que dice la voz; también es el texto de los subtítulos. Opcional |
| `antes` | Segundos de imagen antes de que empiece la voz |
| `cola` | Segundos extra al final, para alcanzar a leer |
| `duracion` | Segundos. Solo para escenas sin voz (por defecto 5 s, o el tiempo de lectura del texto) |

### Sincronizar con la voz: `cuando`

Casi todos los elementos (puntos, pasos, nodos, filas, tarjetas…) aceptan `"cuando": "frase"`.
El elemento aparece en el instante en que la narración de esa escena dice la frase. No importan
mayúsculas, acentos ni puntuación, pero las palabras deben estar seguidas en el texto; si la frase
no existe, el render falla con un mensaje que lo indica.

```json
{"titulo": "Inventario al día", "cuando": "el inventario se actualiza"}
```

Sin `cuando`, los elementos se reparten de forma pareja a lo largo de la narración. En modo sin voz
los tiempos se estiman según la posición de la frase en el texto.

### Tipos de escena

| `tipo` | Para qué | Campos propios |
|---|---|---|
| `portada` | Título inicial | `encabezado`, `subtitulo`, `etiqueta`, `pie` |
| `cifra` | Problema o dato con cifra animada | `cifra` {`valor`, `desde`, `prefijo`, `sufijo`, `decimales`, `etiqueta`, `tono`, `cuando`}, `texto`, `puntos[]` |
| `puntos` | Lista de viñetas | `puntos[]` {`titulo`, `detalle`, `icono`, `tono`, `cuando`} |
| `flujo` | Pasos con cajas y flechas animadas | `pasos[]` {`titulo`, `detalle`, `icono`, `tono`, `cuando`} |
| `arquitectura` | Diagrama por capas | `capas[]` {`titulo`, `tono`, `nodos[]` {`id`, `titulo`, `detalle`, `icono`, `cuando`}}, `conexiones[]` {`de`, `a`, `etiqueta`, `punteada`, `cuando`} |
| `comparacion` | Tabla comparativa | `columnas[]`, `destacada` (índice), `filas[]` {`concepto`, `valores[]`, `cuando`}. Un valor `true`/`false` (o `"sí"`/`"no"`) se dibuja como ✓ / ✗ |
| `tarjetas` | Alcance por bloques, beneficios, planes | `tarjetas[]` {`etiqueta`, `titulo`, `detalle`, `puntos[]`, `icono`, `tono`, `cuando`} |
| `checklist` | Próximos pasos | `items[]` {`texto`, `detalle`, `etiqueta`, `cuando`} |
| `cita` | Cita o testimonio | `cita`, `autor`, `cargo` |
| `imagen` | Imagen o captura con zoom (Ken Burns) | `src` (en `public/`), `pie`, `marco` (`navegador` \| `ninguno`), `ajuste` (`cubrir` \| `contener`), `zoom` {`desde`, `hasta`, `foco` [x %, y %]} |
| `recorrido` | App paso a paso, con cursor, clics y resaltados | `seccion`, `vista` {`ancho`, `alto`}, `pasos[]` {`img`, `url`, `clic` [x, y], `resalta` [x, y, ancho, alto], `nota`, `cuando`}. Pensado para 1920×1080 |
| `dibujo` | Escena animada a medida, con varias tomas | `dibujo`: nombre registrado en `src/escenas/Dibujos.tsx`. Pensado para 1080×1350 |
| `cierre` | Placa final | `encabezado`, `subtitulo`, `contacto` |

Iconos disponibles (`"icono": "nombre"`): `alerta`, `base`, `caja`, `calendario`, `campana`,
`candado`, `codigo`, `cohete`, `correo`, `documento`, `engranaje`, `equis`, `escudo`, `estrella`,
`globo`, `grafico`, `lupa`, `mensaje`, `moneda`, `movil`, `nube`, `persona`, `rayo`, `reloj`,
`servidor`, `tendencia`, `usuarios`, `visto`.

Recomendaciones de cantidad para que todo quepa: `flujo` hasta 5–6 pasos, `puntos` hasta 6–8,
`tarjetas` hasta 6, `comparacion` hasta 7 filas y 3 columnas, `arquitectura` hasta 3–4 capas con
3–4 nodos cada una.

## Modo sin voz

Tres formas de producir sin TTS (no se envía nada a Microsoft):

- `"sinVoz": true` en `meta`: todo el guion sin voz.
- `npm run video -- --sin-voz`: solo ese render.
- Quitar `narracion` de una escena: esa escena queda muda y dura lo que diga `duracion`.

Si la escena conserva su `narracion`, el texto se muestra como subtítulos y la duración se calcula
con el tiempo de lectura (o se fija con `duracion`).

## Voces recomendadas en español

| Región | Mujer | Hombre |
|---|---|---|
| México (`es-MX`) | `es-MX-DaliaNeural` | `es-MX-JorgeNeural` |
| Colombia (`es-CO`) | `es-CO-SalomeNeural` | `es-CO-GonzaloNeural` |
| España (`es-ES`) | `es-ES-ElviraNeural`, `es-ES-XimenaNeural` | `es-ES-AlvaroNeural` |
| Argentina (`es-AR`) | `es-AR-ElenaNeural` | `es-AR-TomasNeural` |

Lista completa: `.venv\Scripts\edge-tts.exe --list-voices`. Para probar una voz sin editar el
guion: `npm run audio -- --voz=es-CO-SalomeNeural --velocidad=+0%`. Una velocidad entre `-10%` y
`+0%` suele sonar natural para presentaciones.

## Escenas dinámicas y recorridos

**Dibujos a medida.** `src/componentes/Piezas.tsx` trae piezas animadas: `Toma` (plano con transición
`zoom`, `empuja` o `sube`), `Persona`, `Robot`, `Hoja`, `Icono`, `Titulo`, `Chip`, `Tecleo`,
`Videollamada`, `Calendario`, `Onda` y otras. En `src/escenas/Dibujos.tsx` se combinan en escenas:
`useMarca()('frase')` da el fotograma en que la voz dice esa frase, y con él se cambia de toma.

**Recorridos.** `captura/tomas.mjs` abre la app con Playwright, guarda las capturas en `public/tomas/` y
anota en `captura/tomas.json` dónde fue cada clic. Trae una página ficticia para probarlo; para tu
app, edita la sección «Recorrido» del script. Playwright se instala aparte:

```powershell
npm install --no-save playwright
npx playwright install chromium
npm run tomas
```

Con la variable `APP` indicas la dirección de tu app y con `CHROME`, un navegador ya instalado.

## Cómo agregar un tipo de escena

1. **Declara sus datos** en `src/guion.ts`: crea el tipo (`EscenaMiTipo = Base & {tipo: 'mi-tipo'; …}`)
   y añádelo a la unión `Escena`.
2. **Crea el componente** en `src/escenas/MiTipo.tsx`. Envuélvelo en `<Marco>` (pone encabezado,
   voz y subtítulos) y usa los ayudantes:
   - `useEscena<EscenaMiTipo>()` → los datos de la escena tal como están en el JSON.
   - `<Area>` o `useArea()` → la zona libre entre el encabezado y los subtítulos.
   - `useTiempos(lista)` → el fotograma en que aparece cada elemento (respeta `cuando`).
   - `entrada()` y `progreso()` de `src/anim.ts` → animaciones; `color`, `tono()` y `fuente` de
     `src/tema.ts` → estilos del tema.
   - `useLienzo()` → `vertical` para adaptar el diseño, `diapositiva` si exporta a PDF.
3. **Regístralo** en `src/escenas/index.ts` (`'mi-tipo': MiTipo`).

```tsx
export const MiTipo = () => {
  const frame = useCurrentFrame();
  const {escena} = useEscena<EscenaMiTipo>();
  const tiempos = useTiempos(escena.elementos);
  return (
    <Marco>
      <Area style={{flexDirection: 'column', gap: 20}}>
        {escena.elementos.map((e, i) => (
          <div key={i} style={{fontSize: 36, ...entrada(frame, tiempos[i])}}>{e.titulo}</div>
        ))}
      </Area>
    </Marco>
  );
};
```

Reglas de Remotion que conviene recordar: anima siempre con `useCurrentFrame()` (las transiciones
y animaciones de CSS no se renderizan) y haz que el estado final de la escena sea el que quieres
ver en la diapositiva del PDF.

## Estructura

```
contenido/
  guion.json              ← el contenido: lo único que hay que editar
  narracion.json          ← generado por `npm run audio`
  ejemplos/               ← catálogo con todos los tipos de escena
public/                   ← imágenes, logo y audios (audio/*.mp3)
scripts/
  generar_audio.py        ← edge-tts: MP3 + tiempos por palabra + subtítulos
  audio.mjs, video.mjs, ligero.mjs, presentacion.mjs, capturas.mjs, revisar.mjs, studio.mjs
  comun.mjs, guion-activo.mjs
captura/                  ← capturas de una app web (tomas.mjs) y página ficticia de prueba
src/
  Root.tsx                ← composiciones; mide los audios y fija la duración
  Video.tsx               ← `Presentacion` (video) y `Diapositivas` (PDF)
  guion.ts                ← tipos del JSON
  narracion.ts            ← tiempos de cada escena y `marca()` (frase → segundo)
  contexto.ts             ← useEscena, useArea, useTiempos, useLienzo
  tema.ts, anim.ts
  componentes/            ← Marco, Subtitulos, Diagrama (flechas), Iconos, Piezas (escenas a medida)
  escenas/                ← un archivo por tipo de escena + index.ts (registro)
docs/capturas/            ← capturas del ejemplo
out/                      ← salidas (ignorado por git)
```

## Privacidad

`edge-tts` usa el servicio de voz en línea de Microsoft Edge: **el texto de la narración se envía
a Microsoft** para sintetizarlo. No pongas datos confidenciales o personales en `narracion`. Lo
único que sale del equipo es ese texto (y los nombres de las fuentes, que se piden a Google Fonts);
el render del video y del PDF es local. Si el contenido es sensible, usa el modo sin voz o graba
la locución por tu cuenta.

## Licencia de Remotion

Remotion no es software de licencia libre para todos los casos: es **gratuito para personas y para
empresas de hasta 3 empleados**; las organizaciones más grandes necesitan una licencia de empresa.
Revisa las condiciones vigentes en <https://www.remotion.dev/docs/license> antes de usar la
plantilla en un proyecto comercial.

## Notas y limitaciones

- **Capturas de sitios en versión móvil.** Chrome headless no baja de ~500 px de ancho de ventana.
  Para capturar una página a tamaño móvil y usarla en una escena `imagen`, cárgala dentro de un
  `<iframe>` de 390 px de ancho y captura ese elemento, en lugar de encoger la ventana.
- **Fuentes.** Inter viene incluida en `public/fuentes/`. Las demás se descargan de Google Fonts al
  renderizar; sin conexión el render se detiene con
  un mensaje claro. Si una familia no tiene todos los pesos (400–800), se usan los disponibles.
- **Arquitectura.** Las conexiones se trazan solas y funcionan mejor entre capas contiguas o entre
  nodos vecinos de una misma capa; una conexión que salte una capa pasará por encima de ella.
- **Diapositivas.** Cada una es el fotograma final de su escena; en las escenas `imagen` se
  muestra la imagen sin el acercamiento.
- **Argumentos en PowerShell.** Si `npm run video -- --vertical` no pasa la opción (algunas
  versiones de PowerShell se comen el `--`), usa los atajos `npm run video:vertical` y
  `npm run presentacion:png`, o llama al script directo: `node scripts/video.mjs --vertical`.
- El MP3 de una escena que borres del guion no se elimina solo de `public/audio/`.
