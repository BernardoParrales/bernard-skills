import {useCurrentFrame} from 'remotion';
import {entrada} from '../anim';
import {Icono} from '../componentes/Iconos';
import {Area, Marco} from '../componentes/Marco';
import {useEscena, useLienzo, useTiempos} from '../contexto';
import type {EscenaComparacion} from '../guion';
import {alfa, color, fuente} from '../tema';

const Valor = ({valor}: {valor: string | boolean}) => {
  const texto = typeof valor === 'string' ? valor.trim().toLowerCase() : valor;
  if (texto === true || texto === 'si' || texto === 'sí') {
    return <Icono nombre="visto" size={44} color={color.verde} />;
  }
  if (texto === false || texto === 'no') {
    return <Icono nombre="equis" size={40} color={color.rojo} />;
  }
  return <>{valor}</>;
};

/** Tabla de comparación (antes/después, planes, alternativas) con una columna resaltada. */
export const Comparacion = () => {
  const frame = useCurrentFrame();
  const {vertical} = useLienzo();
  const {escena} = useEscena<EscenaComparacion>();
  const {columnas, filas, destacada} = escena;
  const tiempos = useTiempos(filas);
  const cuerpo = vertical ? 25 : filas.length > 5 ? 26 : 30;
  const relleno = vertical ? '18px 14px' : filas.length > 5 ? '15px 24px' : '21px 28px';
  const fondoColumna = (i: number) => (i === destacada ? alfa(color.acento, 0.13) : 'transparent');
  return (
    <Marco>
      <Area>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `${vertical ? 1.05 : 1.25}fr repeat(${columnas.length}, 1fr)`,
            width: vertical ? '100%' : Math.min(1728, 620 + columnas.length * 420),
            fontSize: cuerpo,
            lineHeight: 1.25,
          }}
        >
          <div />
          {columnas.map((columna, i) => (
            <div
              key={i}
              style={{
                padding: relleno,
                textAlign: 'center',
                fontFamily: fuente.titulos,
                fontSize: cuerpo + 4,
                fontWeight: 800,
                borderRadius: '18px 18px 0 0',
                color: i === destacada ? color.fondo : color.texto,
                backgroundColor: i === destacada ? color.acento : 'transparent',
                ...entrada(frame, 8 + i * 4),
              }}
            >
              {columna}
            </div>
          ))}
          {filas.map((fila, f) => {
            const borde = `2px solid ${color.borde}`;
            const estilo = entrada(frame, tiempos[f], 16);
            return [
              <div key={`${f}-c`} style={{padding: relleno, fontWeight: 600, borderTop: borde, ...estilo}}>
                {fila.concepto}
              </div>,
              ...columnas.map((_, i) => (
                <div
                  key={`${f}-${i}`}
                  style={{
                    padding: relleno,
                    borderTop: borde,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    fontWeight: i === destacada ? 700 : 500,
                    color: i === destacada ? color.texto : color.tenue,
                    backgroundColor: fondoColumna(i),
                    borderRadius: f === filas.length - 1 ? '0 0 18px 18px' : 0,
                    opacity: estilo.opacity,
                  }}
                >
                  <Valor valor={fila.valores[i] ?? ''} />
                </div>
              )),
            ];
          })}
        </div>
      </Area>
    </Marco>
  );
};
