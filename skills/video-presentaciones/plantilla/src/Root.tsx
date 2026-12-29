import {ALL_FORMATS, Input, UrlSource} from 'mediabunny';
import {type CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {FPS, guion} from './guion';
import {fotogramasEscena, obtenerPistas} from './narracion';
import {cargarFuentes} from './tema';
import {Diapositivas, Presentacion, type PropsVideo} from './Video';

cargarFuentes();

const duracionAudio = async (ruta: string) => {
  try {
    const input = new Input({formats: ALL_FORMATS, source: new UrlSource(staticFile(ruta))});
    return await input.computeDuration();
  } catch (error) {
    throw new Error(
      `No se pudo leer public/${ruta}. Genera la voz con "npm run audio" o usa el modo sin voz. (${error})`,
    );
  }
};

/** Resolución de salida: la del guion, girada si se pide un formato concreto. */
const resolucion = (formato: PropsVideo['formato']) => {
  const {ancho = 1920, alto = 1080} = guion.meta.resolucion ?? {};
  const largo = Math.max(ancho, alto);
  const corto = Math.min(ancho, alto);
  if (formato === 'vertical') {
    return {width: corto, height: largo};
  }
  if (formato === 'horizontal') {
    return {width: largo, height: corto};
  }
  return {width: ancho, height: alto};
};

/** La duración de cada escena (y del video) sale de la duración real de su audio. */
const calcular =
  (diapositivas: boolean): CalculateMetadataFunction<PropsVideo> =>
  async ({props}) => {
    const pistas = obtenerPistas(props.sinVoz);
    const duracionesAudio = await Promise.all(pistas.map((p) => (p.audio ? duracionAudio(p.audio) : null)));
    const total = pistas.reduce((suma, p, i) => suma + fotogramasEscena(p, duracionesAudio[i], FPS), 0);
    return {
      ...resolucion(props.formato),
      fps: FPS,
      durationInFrames: diapositivas ? pistas.length : total,
      props: {...props, duracionesAudio},
    };
  };

const propsIniciales: PropsVideo = {formato: null, sinVoz: false, duracionesAudio: []};

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="Presentacion"
        component={Presentacion}
        durationInFrames={300}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={propsIniciales}
        calculateMetadata={calcular(false)}
      />
      <Composition
        id="Diapositivas"
        component={Diapositivas}
        durationInFrames={1}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={propsIniciales}
        calculateMetadata={calcular(true)}
      />
    </>
  );
};
