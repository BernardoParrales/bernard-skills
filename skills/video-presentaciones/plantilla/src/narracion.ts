// Tiempos de cada escena: con voz (edge-tts) o sin voz (duración fija / tiempo de lectura).
import datos from '@narracion';
import {type Escena, guion} from './guion';

/** Silencio antes de que empiece la voz de cada escena (segundos). */
export const ENTRADA_S = 0.45;
/** Aire después de que termina el audio de cada escena (segundos). */
export const COLA_S = 0.45;
/** Duración por defecto de una escena sin narración ni `duracion` (segundos). */
const SIN_TEXTO_S = 5;
/** Velocidad de lectura para estimar tiempos en modo sin voz (palabras por segundo). */
const PALABRAS_POR_S = 2.6;
const MAX_SUBTITULO = 74;

export type Subtitulo = {text: string; startMs: number; endMs: number};
type Palabra = {t: number; n: string};

type NarracionGenerada = {
  escenas: {
    id: string;
    texto: string;
    audio: string;
    finVozMs: number;
    palabras: Palabra[];
    subtitulos: Subtitulo[];
  }[];
};

export type Pista = {
  id: string;
  /** Ruta del MP3 dentro de public/, o null si la escena no tiene voz. */
  audio: string | null;
  /** Segundo (desde que empieza la voz) en que termina de hablar o de «leerse». */
  finVozS: number;
  /** Duración total de la escena si no tiene voz; null = la fija la duración del audio. */
  duracionFijaS: number | null;
  palabras: Palabra[];
  subtitulos: Subtitulo[];
  /** Aire extra al final de la escena (segundos). */
  extraS: number;
  /** Segundo de la escena en que empieza la voz. */
  entradaS: number;
};

const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '');

/** Parte un texto en subtítulos cortos, cortando de preferencia al final de las oraciones. */
const partir = (texto: string): string[] => {
  const bloques: string[] = [];
  for (const oracion of texto.split(/(?<=[.!?…])\s+/)) {
    let actual = '';
    for (const palabra of oracion.trim().split(/\s+/)) {
      if (actual && (actual + ' ' + palabra).length > MAX_SUBTITULO) {
        bloques.push(actual);
        actual = palabra;
      } else {
        actual = actual ? actual + ' ' + palabra : palabra;
      }
    }
    if (actual) {
      bloques.push(actual);
    }
  }
  return bloques;
};

/** Pista sin voz: los tiempos por palabra se estiman repartiendo el texto en el tiempo de lectura. */
const pistaSinVoz = (escena: Escena): Pista => {
  const texto = escena.narracion?.trim() ?? '';
  if (!texto) {
    const duracion = escena.duracion ?? SIN_TEXTO_S;
    return {
      id: escena.id,
      audio: null,
      finVozS: Math.max(1, duracion - ENTRADA_S - COLA_S - 1),
      duracionFijaS: duracion,
      palabras: [],
      subtitulos: [],
      extraS: escena.cola ?? 0,
      entradaS: ENTRADA_S + (escena.antes ?? 0),
    };
  }
  const bloques = partir(texto);
  const total = bloques.reduce((suma, b) => suma + b.split(' ').length, 0);
  const lectura = escena.duracion
    ? Math.max(1, escena.duracion - ENTRADA_S - COLA_S)
    : Math.max(3, total / PALABRAS_POR_S);
  const msPorPalabra = (lectura * 1000) / total;
  const palabras: Palabra[] = [];
  const subtitulos: Subtitulo[] = [];
  for (const bloque of bloques) {
    const inicio = palabras.length;
    for (const palabra of bloque.split(' ')) {
      const n = normalizar(palabra);
      // Igual que edge-tts: los signos sueltos no cuentan como palabra.
      palabras.push({t: Math.round(palabras.length * msPorPalabra), n});
    }
    subtitulos.push({
      text: bloque,
      startMs: Math.round(inicio * msPorPalabra),
      endMs: Math.round(palabras.length * msPorPalabra),
    });
  }
  return {
    id: escena.id,
    audio: null,
    finVozS: lectura,
    duracionFijaS: escena.duracion ?? ENTRADA_S + lectura + COLA_S,
    palabras: palabras.filter((p) => p.n),
    subtitulos,
    extraS: escena.cola ?? 0,
      entradaS: ENTRADA_S + (escena.antes ?? 0),
  };
};

const generada = datos as unknown as NarracionGenerada;
const avisadas = new Set<string>();

const calcularPistas = (sinVoz: boolean): Pista[] =>
  guion.escenas.map((escena) => {
    const texto = escena.narracion?.trim();
    if (sinVoz || !texto) {
      return pistaSinVoz(escena);
    }
    const audio = generada.escenas.find((e) => e.id === escena.id);
    if (!audio || audio.texto !== texto) {
      if (!avisadas.has(escena.id)) {
        avisadas.add(escena.id);
        console.warn(
          `Escena «${escena.id}»: no hay audio o el texto cambió; se muestra sin voz. Ejecuta "npm run audio".`,
        );
      }
      return pistaSinVoz(escena);
    }
    return {
      id: escena.id,
      audio: audio.audio,
      finVozS: audio.finVozMs / 1000,
      duracionFijaS: null,
      palabras: audio.palabras,
      subtitulos: audio.subtitulos,
      extraS: escena.cola ?? 0,
      entradaS: ENTRADA_S + (escena.antes ?? 0),
    };
  });

const cache = new Map<boolean, Pista[]>();

/** Pistas de todas las escenas. `sinVoz` fuerza el modo sin TTS (también `meta.sinVoz` en el guion). */
export const obtenerPistas = (sinVoz = false): Pista[] => {
  const clave = sinVoz || guion.meta.sinVoz === true;
  if (!cache.has(clave)) {
    cache.set(clave, calcularPistas(clave));
  }
  return cache.get(clave)!;
};

/**
 * Segundo (desde el inicio de la escena) en que la narración dice `frase`.
 * Permite sincronizar las animaciones con la voz aunque se regenere el audio.
 * Devuelve null si la escena no tiene narración.
 */
export const marca = (pista: Pista, frase: string): number | null => {
  if (pista.palabras.length === 0) {
    return null;
  }
  const buscadas = normalizar(frase).split(' ').filter(Boolean);
  for (let i = 0; i <= pista.palabras.length - buscadas.length; i++) {
    if (buscadas.every((b, j) => pista.palabras[i + j].n === b)) {
      return pista.entradaS + pista.palabras[i].t / 1000;
    }
  }
  throw new Error(`La frase «${frase}» no está en la narración de la escena «${pista.id}»`);
};

/** Duración de una escena en fotogramas (`duracionAudioS` = duración real del MP3, si tiene voz). */
export const fotogramasEscena = (pista: Pista, duracionAudioS: number | null, fps: number) =>
  pista.duracionFijaS !== null || duracionAudioS === null
    ? Math.round(((pista.duracionFijaS ?? SIN_TEXTO_S) + pista.entradaS - ENTRADA_S + pista.extraS) * fps)
    : Math.ceil((pista.entradaS + duracionAudioS + COLA_S + pista.extraS) * fps);
