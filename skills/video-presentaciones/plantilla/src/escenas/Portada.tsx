import {useCurrentFrame} from 'remotion';
import {entrada, progreso} from '../anim';
import {Area, Logo, Marco} from '../componentes/Marco';
import {useEscena, useLienzo} from '../contexto';
import {type EscenaCierre, type EscenaPortada, guion} from '../guion';
import {alfa, color, fuente} from '../tema';

/** En la primera escena el texto ya está puesto: el fotograma 0 es también la miniatura del video. */
const useFrameTexto = () => {
  const frame = useCurrentFrame();
  return useEscena().indice === 0 ? frame + 90 : frame;
};

const Etiqueta = ({texto, inicio}: {texto: string; inicio: number}) => {
  const frame = useFrameTexto();
  return (
    <div
      style={{
        fontSize: 26,
        fontWeight: 700,
        letterSpacing: 3,
        textTransform: 'uppercase',
        color: color.acento,
        border: `2px solid ${alfa(color.acento, 0.5)}`,
        borderRadius: 999,
        padding: '8px 26px',
        ...entrada(frame, inicio),
      }}
    >
      {texto}
    </div>
  );
};

/** Placa centrada que comparten la portada y el cierre. */
const Placa = ({
  etiqueta,
  titulo,
  subtitulo,
  pie,
  pieDestacado = false,
}: {
  etiqueta?: string;
  titulo: string;
  subtitulo?: string;
  pie?: string;
  pieDestacado?: boolean;
}) => {
  const frame = useFrameTexto();
  const frameReal = useCurrentFrame();
  const {vertical} = useLienzo();
  return (
    <Marco>
      <Area style={{flexDirection: 'column', textAlign: 'center'}}>
        <Logo alto={120} style={{marginBottom: 44, ...entrada(frame, 3)}} />
        {etiqueta ? <Etiqueta texto={etiqueta} inicio={8} /> : null}
        <div
          style={{
            fontFamily: fuente.titulos,
            fontSize: vertical ? 88 : 104,
            fontWeight: 800,
            lineHeight: 1.06,
            letterSpacing: -2,
            marginTop: 30,
            maxWidth: 1500,
            textWrap: 'balance',
            ...entrada(frame, 14, 40),
          }}
        >
          {titulo}
        </div>
        <div
          style={{
            height: 8,
            width: 240 * progreso(frameReal, 24, 26),
            borderRadius: 4,
            backgroundColor: color.acento,
            margin: '40px 0',
          }}
        />
        {subtitulo ? (
          <div
            style={{
              fontSize: vertical ? 40 : 42,
              color: color.tenue,
              lineHeight: 1.3,
              maxWidth: 1250,
              textWrap: 'balance',
              ...entrada(frame, 30),
            }}
          >
            {subtitulo}
          </div>
        ) : null}
        {pie ? (
          <div
            style={{
              marginTop: 48,
              fontSize: pieDestacado ? 34 : 28,
              fontWeight: 600,
              color: pieDestacado ? color.fondo : color.tenue,
              backgroundColor: pieDestacado ? color.acento : 'transparent',
              borderRadius: 14,
              padding: pieDestacado ? '14px 34px' : 0,
              ...entrada(frame, 42),
            }}
          >
            {pie}
          </div>
        ) : null}
      </Area>
    </Marco>
  );
};

export const Portada = () => {
  const {escena} = useEscena<EscenaPortada>();
  return (
    <Placa
      etiqueta={escena.etiqueta ?? guion.meta.cliente}
      titulo={escena.encabezado ?? guion.meta.titulo}
      subtitulo={escena.subtitulo}
      pie={escena.pie}
    />
  );
};

export const Cierre = () => {
  const {escena} = useEscena<EscenaCierre>();
  return (
    <Placa
      titulo={escena.encabezado ?? guion.meta.titulo}
      subtitulo={escena.subtitulo}
      pie={escena.contacto}
      pieDestacado
    />
  );
};
