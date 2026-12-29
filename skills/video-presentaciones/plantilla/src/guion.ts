// Tipos del archivo de contenido (contenido/guion.json) y su carga.
// El alias `@guion` apunta al guion activo (ver remotion.config.ts y scripts/comun.mjs).
import datos from '@guion';

/** Nombre de un color del tema (`acento`, `azul`, `ambar`, `rojo`, `verde`…) o un hex `#RRGGBB`. */
export type Tono = string;

/** Campos comunes a todas las escenas. */
type Base = {
  /** Identificador único; da nombre al MP3 (public/audio/<id>.mp3). */
  id: string;
  /** Título del encabezado. Si se omite, la escena no lleva encabezado. */
  titulo?: string;
  /** Texto que dice la voz (y que se muestra como subtítulos). Opcional. */
  narracion?: string;
  /** Duración fija en segundos. Solo se usa si la escena no tiene voz. */
  duracion?: number;
  /** Segundos de imagen antes de que empiece la voz. */
  antes?: number;
  /** Segundos extra al final, para alcanzar a leer. */
  cola?: number;
};

/** Elemento que puede sincronizarse con la voz: aparece cuando se dice la frase `cuando`. */
type Sincronizable = {cuando?: string};

export type Punto = Sincronizable & {titulo: string; detalle?: string; icono?: string; tono?: Tono};

export type EscenaPortada = Base & {
  tipo: 'portada';
  etiqueta?: string;
  /** Título grande (si se omite se usa `meta.titulo`). */
  encabezado?: string;
  subtitulo?: string;
  pie?: string;
};

export type EscenaCifra = Base & {
  tipo: 'cifra';
  cifra: Sincronizable & {
    valor: number;
    desde?: number;
    prefijo?: string;
    sufijo?: string;
    decimales?: number;
    etiqueta?: string;
    tono?: Tono;
  };
  texto?: string;
  puntos?: Punto[];
};

export type EscenaPuntos = Base & {tipo: 'puntos'; puntos: Punto[]};

export type EscenaFlujo = Base & {tipo: 'flujo'; pasos: Punto[]};

export type EscenaArquitectura = Base & {
  tipo: 'arquitectura';
  capas: {
    titulo: string;
    tono?: Tono;
    nodos: (Sincronizable & {id: string; titulo: string; detalle?: string; icono?: string})[];
  }[];
  conexiones?: (Sincronizable & {de: string; a: string; etiqueta?: string; punteada?: boolean})[];
};

export type EscenaComparacion = Base & {
  tipo: 'comparacion';
  columnas: string[];
  /** Índice (desde 0) de la columna resaltada. */
  destacada?: number;
  /** En `valores`: texto, o `true`/`false` (también "si"/"no") para ✓ / ✗. */
  filas: (Sincronizable & {concepto: string; valores: (string | boolean)[]})[];
};

export type EscenaTarjetas = Base & {
  tipo: 'tarjetas';
  tarjetas: (Punto & {etiqueta?: string; puntos?: string[]})[];
};

export type EscenaChecklist = Base & {
  tipo: 'checklist';
  items: (Sincronizable & {texto: string; detalle?: string; etiqueta?: string})[];
};

export type EscenaCita = Base & {tipo: 'cita'; cita: string; autor?: string; cargo?: string};

export type EscenaImagen = Base & {
  tipo: 'imagen';
  /** Ruta dentro de public/ (p. ej. "demo/panel.svg"). */
  src: string;
  pie?: string;
  /** `navegador` dibuja una ventana alrededor; `ninguno` muestra la imagen sola. */
  marco?: 'navegador' | 'ninguno';
  ajuste?: 'cubrir' | 'contener';
  /** Ken Burns: escala inicial y final, y punto de interés en % [x, y]. */
  zoom?: {desde?: number; hasta?: number; foco?: [number, number]};
};

export type EscenaCierre = Base & {
  tipo: 'cierre';
  encabezado?: string;
  subtitulo?: string;
  contacto?: string;
};

/** Recorrido de una app con capturas reales; coordenadas en píxeles de la vista capturada. */
export type EscenaRecorrido = Base & {
  tipo: 'recorrido';
  seccion: string;
  vista: {ancho: number; alto: number};
  pasos: (Sincronizable & {
    img: string;
    url: string;
    clic?: [number, number];
    resalta?: [number, number, number, number];
    nota?: string;
  })[];
};

/** Escena dibujada a medida, con varias tomas (src/escenas/Dibujos.tsx). */
export type EscenaDibujo = Base & {tipo: 'dibujo'; dibujo: string};

export type Escena =
  | EscenaPortada
  | EscenaCifra
  | EscenaPuntos
  | EscenaFlujo
  | EscenaArquitectura
  | EscenaComparacion
  | EscenaTarjetas
  | EscenaChecklist
  | EscenaCita
  | EscenaImagen
  | EscenaRecorrido
  | EscenaDibujo
  | EscenaCierre;

export type Guion = {
  meta: {
    titulo: string;
    cliente?: string;
    /** Idioma BCP 47 (formato de números), p. ej. "es-MX". */
    idioma?: string;
    /** Voz de edge-tts, p. ej. "es-MX-DaliaNeural". */
    voz?: string;
    /** Velocidad de la voz, p. ej. "-8%". */
    velocidad?: string;
    /** true = sin TTS: solo texto y duraciones fijas por escena. */
    sinVoz?: boolean;
    /** false = no quemar subtítulos en el video. */
    subtitulos?: boolean;
    resolucion?: {ancho: number; alto: number};
    fps?: number;
  };
  tema?: {
    colores?: Record<string, string>;
    fuentes?: {titulos?: string; texto?: string};
    /** Ruta dentro de public/ del logo (SVG o PNG). */
    logo?: string;
  };
  escenas: Escena[];
};

export const guion = datos as unknown as Guion;

const ids = new Set<string>();
for (const escena of guion.escenas) {
  if (!escena.id || ids.has(escena.id)) {
    throw new Error(`Cada escena necesita un "id" único (revisa «${escena.id}») en el guion`);
  }
  ids.add(escena.id);
}

export const FPS = guion.meta.fps ?? 30;
export const IDIOMA = guion.meta.idioma ?? 'es-MX';
