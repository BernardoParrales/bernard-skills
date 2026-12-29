import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {guion} from './guion';

const base = {
  fondo: '#0A1628',
  fondo2: '#10233F',
  panel: '#13294A',
  panelClaro: '#1A3560',
  borde: '#2B4A78',
  texto: '#F2F6FC',
  tenue: '#9DB2D0',
  acento: '#39C6B5',
  azul: '#5B9BFF',
  ambar: '#F2B544',
  rojo: '#F0716B',
  verde: '#5FD08A',
};

/** Colores del tema: los de `tema.colores` del guion pisan a los predeterminados. */
export const color: typeof base & Record<string, string> = {...base, ...guion.tema?.colores};

/** Colores que se reparten por turno entre elementos sin `tono` propio. */
export const ciclo = [color.acento, color.azul, color.ambar, color.verde, color.rojo];

/** Resuelve un tono del guion: nombre de color del tema o hex. */
export const tono = (nombre: string | undefined, defecto: string = color.acento): string => {
  if (!nombre) {
    return defecto;
  }
  if (nombre.startsWith('#')) {
    return nombre;
  }
  if (!(nombre in color)) {
    throw new Error(`Tono desconocido «${nombre}». Usa un color del tema (${Object.keys(color).join(', ')}) o un hex #RRGGBB`);
  }
  return color[nombre];
};

/** Color hex (#RRGGBB) con transparencia. */
export const alfa = (hex: string, a: number) => {
  const canal = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgba(${canal(0)}, ${canal(1)}, ${canal(2)}, ${a})`;
};

const familiaTexto = guion.tema?.fuentes?.texto ?? 'Inter';
const familiaTitulos = guion.tema?.fuentes?.titulos ?? familiaTexto;

export const fuente = {
  texto: `"${familiaTexto}", sans-serif`,
  titulos: `"${familiaTitulos}", sans-serif`,
};

const PESOS = [400, 500, 600, 700, 800];
// Texto de muestra para forzar la descarga de los glifos latinos antes de renderizar.
const MUESTRA = 'AaÁáÑñÜü¿¡0123 €“”…·';
let cargadas = false;

const hojaDeEstilos = (url: string) =>
  new Promise<void>((resolver, rechazar) => {
    const enlace = document.createElement('link');
    enlace.rel = 'stylesheet';
    enlace.href = url;
    enlace.onload = () => resolver();
    enlace.onerror = () => {
      enlace.remove();
      rechazar(new Error(url));
    };
    document.head.appendChild(enlace);
  });

const cargarFamilia = async (familia: string) => {
  if (familia === 'Inter') {
    // Inter viene en public/fuentes: así el render no depende de Google Fonts.
    const local = new FontFace('Inter', `url(${staticFile('fuentes/inter.woff2')})`, {weight: '100 900'});
    document.fonts.add(await local.load());
    return;
  }
  const nombre = encodeURIComponent(familia).replace(/%20/g, '+');
  // No todas las familias tienen todos los pesos: se intenta de más a menos.
  const intentos = [PESOS, [400, 700], [400]];
  for (const pesos of intentos) {
    try {
      await hojaDeEstilos(
        `https://fonts.googleapis.com/css2?family=${nombre}:wght@${pesos.join(';')}&display=block`,
      );
      await Promise.all(pesos.map((peso) => document.fonts.load(`${peso} 40px "${familia}"`, MUESTRA)));
      return;
    } catch {
      // Se prueba con menos pesos.
    }
  }
  throw new Error(
    `No se pudo cargar «${familia}» de Google Fonts (revisa tema.fuentes en el guion y la conexión a internet)`,
  );
};

/** Descarga de Google Fonts las familias del tema; el render espera a que estén listas. */
export const cargarFuentes = () => {
  if (cargadas || typeof document === 'undefined') {
    return;
  }
  cargadas = true;
  const espera = delayRender('Cargando las fuentes del tema');
  Promise.all([...new Set([familiaTexto, familiaTitulos])].map(cargarFamilia))
    .then(() => continueRender(espera))
    .catch((error) => cancelRender(error));
};
