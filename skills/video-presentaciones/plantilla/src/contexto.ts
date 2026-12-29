// Contexto que comparten las escenas: lienzo de diseño, datos de la escena y tiempos.
import {createContext, useContext} from 'react';
import {useVideoConfig} from 'remotion';
import type {Escena} from './guion';
import {type Pista, marca} from './narracion';

export type Lienzo = {
  /** Tamaño del lienzo de diseño: 1920×1080 en horizontal, 1080×1920 en vertical. */
  ancho: number;
  alto: number;
  vertical: boolean;
  /** true al exportar diapositivas: sin voz, sin subtítulos y con la escena en su estado final. */
  diapositiva: boolean;
  /** Si se queman los subtítulos. */
  subtitulos: boolean;
};

export const LienzoCtx = createContext<Lienzo>({
  ancho: 1920,
  alto: 1080,
  vertical: false,
  diapositiva: false,
  subtitulos: true,
});

export type DatosEscena = {
  indice: number;
  /** Número que se muestra en el encabezado (solo cuentan las escenas con título). */
  numero: number;
  escena: Escena;
  pista: Pista;
};

export const EscenaCtx = createContext<DatosEscena | null>(null);

export const useLienzo = () => useContext(LienzoCtx);

export const useEscena = <T extends Escena = Escena>() => {
  const datos = useContext(EscenaCtx);
  if (!datos) {
    throw new Error('useEscena() solo funciona dentro de una escena');
  }
  return datos as DatosEscena & {escena: T};
};

/** Zona libre para el contenido de la escena (bajo el encabezado y sobre los subtítulos). */
export const useArea = () => {
  const {ancho, alto, vertical, subtitulos} = useLienzo();
  const {escena, pista} = useEscena();
  const margen = vertical ? 64 : 96;
  const arriba = escena.titulo ? (vertical ? 220 : 176) : vertical ? 120 : 80;
  const abajo = subtitulos && pista.subtitulos.length > 0 ? (vertical ? 340 : 216) : vertical ? 120 : 80;
  return {x: margen, y: arriba, ancho: ancho - margen * 2, alto: alto - arriba - abajo};
};

/**
 * Fotograma en que aparece cada elemento de una lista.
 * Si el elemento trae `cuando`, aparece al decirse esa frase; si no, se reparten
 * de forma pareja a lo largo de la narración (o de la escena, si no hay voz).
 */
export const useTiempos = (elementos: readonly {cuando?: string}[]): number[] => {
  const {pista} = useEscena();
  const {fps} = useVideoConfig();
  const inicio = pista.entradaS + 0.2;
  const fin = pista.entradaS + pista.finVozS * 0.85;
  return elementos.map((elemento, i) => {
    const dicha = elemento.cuando ? marca(pista, elemento.cuando) : null;
    const segundo = dicha ?? inicio + ((fin - inicio) * i) / Math.max(1, elementos.length);
    return Math.round(segundo * fps);
  });
};
