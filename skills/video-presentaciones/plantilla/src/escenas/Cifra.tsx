import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {entrada, progreso} from '../anim';
import {Icono} from '../componentes/Iconos';
import {Area, Marco, panel} from '../componentes/Marco';
import {useArea, useEscena, useLienzo, useTiempos} from '../contexto';
import {type EscenaCifra, IDIOMA} from '../guion';
import {alfa, color, fuente, tono} from '../tema';

/** Problema o dato clave: una cifra grande que cuenta hasta su valor, con texto de apoyo. */
export const Cifra = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical} = useLienzo();
  const area = useArea();
  const {escena} = useEscena<EscenaCifra>();
  const {cifra, texto} = escena;
  const puntos = escena.puntos ?? [];
  const [tCifra, ...tPuntos] = useTiempos([cifra, ...puntos]);
  const tinte = tono(cifra.tono, color.ambar);
  const conApoyo = Boolean(texto) || puntos.length > 0;

  const formato = new Intl.NumberFormat(IDIOMA, {
    minimumFractionDigits: cifra.decimales ?? 0,
    maximumFractionDigits: cifra.decimales ?? 0,
  });
  const valor = interpolate(frame, [tCifra, tCifra + 1.6 * fps], [cifra.desde ?? 0, cifra.valor], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const escribir = (v: number) => `${cifra.prefijo ?? ''}${formato.format(v)}${cifra.sufijo ?? ''}`;
  const anchoPanel = vertical || !conApoyo ? area.ancho : area.ancho * 0.46;
  // El tamaño se ajusta al largo del valor final para que nunca se desborde.
  const cuerpo = Math.max(80, Math.min(220, (anchoPanel * 1.45) / escribir(cifra.valor).length));

  return (
    <Marco>
      <Area style={{flexDirection: vertical ? 'column' : 'row', gap: vertical ? 48 : 64}}>
        <div
          style={{
            ...panel,
            width: anchoPanel,
            padding: '56px 40px',
            textAlign: 'center',
            borderColor: alfa(tinte, 0.6),
            ...entrada(frame, tCifra - 6),
          }}
        >
          <div
            style={{
              fontFamily: fuente.titulos,
              fontSize: cuerpo,
              fontWeight: 800,
              lineHeight: 1,
              color: tinte,
              fontVariantNumeric: 'tabular-nums',
              whiteSpace: 'nowrap',
            }}
          >
            {escribir(valor)}
          </div>
          <div
            style={{
              height: 8,
              width: `${progreso(frame, tCifra, 1.6 * fps) * 60}%`,
              backgroundColor: tinte,
              borderRadius: 4,
              margin: '32px auto 0',
            }}
          />
          {cifra.etiqueta ? (
            <div style={{fontSize: 34, fontWeight: 600, marginTop: 28, lineHeight: 1.25, textWrap: 'balance'}}>
              {cifra.etiqueta}
            </div>
          ) : null}
        </div>
        {conApoyo ? (
          <div style={{flex: vertical ? 'none' : 1, width: vertical ? '100%' : undefined}}>
            {texto ? (
              <div
                style={{
                  fontSize: 40,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  marginBottom: puntos.length ? 36 : 0,
                  textWrap: 'balance',
                  ...entrada(frame, tCifra + 8),
                }}
              >
                {texto}
              </div>
            ) : null}
            {puntos.map((punto, i) => (
              <div
                key={i}
                style={{display: 'flex', gap: 22, alignItems: 'flex-start', marginTop: 26, ...entrada(frame, tPuntos[i])}}
              >
                <Icono nombre={punto.icono ?? 'alerta'} size={46} color={tono(punto.tono, tinte)} />
                <div>
                  <div style={{fontSize: 32, fontWeight: 700, lineHeight: 1.25}}>{punto.titulo}</div>
                  {punto.detalle ? (
                    <div style={{fontSize: 26, color: color.tenue, lineHeight: 1.3, marginTop: 4}}>{punto.detalle}</div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </Area>
    </Marco>
  );
};
