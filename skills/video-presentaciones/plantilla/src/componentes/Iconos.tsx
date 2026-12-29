// Iconos de línea (24×24). Se eligen desde el guion por nombre: "icono": "candado".
import type {ReactNode} from 'react';

const trazos: Record<string, ReactNode> = {
  alerta: (
    <>
      <path d="M12 4l9 15.500H3z" />
      <path d="M12 10v4.500M12 17.200h.01" />
    </>
  ),
  base: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.700 3.100 3 7 3s7-1.300 7-3V6" />
      <path d="M5 12c0 1.700 3.100 3 7 3s7-1.300 7-3" />
    </>
  ),
  caja: (
    <>
      <path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z" />
      <path d="M4 7.500l8 4.500 8-4.500M12 12v9" />
    </>
  ),
  calendario: (
    <>
      <rect x="4" y="5.500" width="16" height="14.500" rx="2" />
      <path d="M4 10h16M8.500 3.500v4M15.500 3.500v4" />
    </>
  ),
  campana: (
    <>
      <path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z" />
      <path d="M10 20.500a2 2 0 0 0 4 0M12 3v2" />
    </>
  ),
  candado: (
    <>
      <rect x="4.500" y="10.500" width="15" height="10" rx="2" />
      <path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2.500" />
    </>
  ),
  codigo: <path d="M8.500 7.500L4 12l4.500 4.500M15.500 7.500L20 12l-4.500 4.500M13.500 5l-3 14" />,
  cohete: (
    <>
      <path d="M12 3c3 2 4.500 5.500 4.500 9.500l-2 3h-5l-2-3C7.500 8.500 9 5 12 3z" />
      <circle cx="12" cy="10" r="1.600" />
      <path d="M10 18.500l2 2.500 2-2.500" />
    </>
  ),
  correo: (
    <>
      <rect x="3.500" y="6" width="17" height="12" rx="2" />
      <path d="M4 7.500l8 6 8-6" />
    </>
  ),
  documento: (
    <>
      <path d="M6 3.500h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20z" />
      <path d="M15 3.500v4h4M9 12h7M9 15.500h7" />
    </>
  ),
  engranaje: (
    <>
      <circle cx="12" cy="12" r="3.200" />
      <path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M5.500 18.500l1.700-1.700M16.800 7.200l1.700-1.700" />
    </>
  ),
  equis: <path d="M6 6l12 12M18 6L6 18" />,
  escudo: (
    <>
      <path d="M12 3l7 3v5.500c0 4.500-3 8-7 9.500-4-1.500-7-5-7-9.500V6z" />
      <path d="M9 12l2.200 2.200L15 10.500" />
    </>
  ),
  estrella: <path d="M12 3.500l2.600 5.300 5.900.900-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800L3.500 9.700l5.900-.900z" />,
  globo: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.500 3.500 8.500s-1 6-3.500 8.500c-2.500-2.500-3.500-5.500-3.500-8.500s1-6 3.500-8.500z" />
    </>
  ),
  grafico: <path d="M4 20h16M7 16v-4M12 16V8M17 16V5" />,
  lupa: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M15.500 15.500L20 20" />
    </>
  ),
  mensaje: <path d="M4.500 5.500h15V16h-8L7 19.500V16H4.500z" />,
  moneda: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M14.500 9.200c-.5-.8-1.400-1.200-2.500-1.200-1.500 0-2.600.8-2.600 2s1 1.700 2.600 2 2.700.8 2.700 2-1.200 2-2.700 2c-1.200 0-2.200-.5-2.700-1.300M12 6.300V8M12 16v1.700" />
    </>
  ),
  movil: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  nube: <path d="M7 18.500a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.600 1.500 3.800 3.800 0 0 1-.6 7.500z" />,
  persona: (
    <>
      <circle cx="12" cy="8" r="3.500" />
      <path d="M5 20c.6-3.600 3.400-5.500 7-5.500s6.400 1.900 7 5.500" />
    </>
  ),
  rayo: <path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z" />,
  reloj: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  servidor: (
    <>
      <rect x="4" y="4" width="16" height="6" rx="1.500" />
      <rect x="4" y="14" width="16" height="6" rx="1.500" />
      <path d="M7.500 7h.01M7.500 17h.01" />
    </>
  ),
  tendencia: <path d="M4 16l5-5 4 3 7-7M15 7h5v5" />,
  usuarios: (
    <>
      <circle cx="9" cy="8.500" r="3" />
      <path d="M3 19.500c.5-3 2.800-4.700 6-4.700s5.500 1.700 6 4.700" />
      <path d="M15.500 5.800a3 3 0 0 1 0 5.400M17.500 15c1.900.6 3.100 2.100 3.500 4.500" />
    </>
  ),
  visto: <path d="M5 12.500l4.500 4.500L19 7.500" />,
};

export const nombresDeIconos = Object.keys(trazos);

export const Icono = ({nombre, size = 64, color = '#fff'}: {nombre: string; size?: number; color?: string}) => {
  if (!(nombre in trazos)) {
    throw new Error(`Icono desconocido «${nombre}». Disponibles: ${nombresDeIconos.join(', ')}`);
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{flexShrink: 0}}
    >
      {trazos[nombre]}
    </svg>
  );
};
