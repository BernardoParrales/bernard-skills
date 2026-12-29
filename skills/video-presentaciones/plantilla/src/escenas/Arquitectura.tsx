import {useCurrentFrame, useVideoConfig} from 'remotion';
import {entrada, progreso} from '../anim';
import {Flecha, type Punto, Rotulo} from '../componentes/Diagrama';
import {Icono} from '../componentes/Iconos';
import {Marco} from '../componentes/Marco';
import {useArea, useEscena, useLienzo, useTiempos} from '../contexto';
import type {EscenaArquitectura} from '../guion';
import {marca} from '../narracion';
import {alfa, ciclo, color, tono} from '../tema';

type Rect = {x: number; y: number; w: number; h: number; capa: number; orden: number};

/**
 * Diagrama de arquitectura por capas: cada capa es una franja con sus nodos y las
 * conexiones se trazan solas (entre capas, en codo; dentro de una capa, en línea recta).
 * Pensado para conectar capas contiguas o nodos vecinos de la misma capa.
 */
export const Arquitectura = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical} = useLienzo();
  const area = useArea();
  const {escena, pista} = useEscena<EscenaArquitectura>();
  const {capas} = escena;
  const conexiones = escena.conexiones ?? [];
  const nodos = capas.flatMap((capa) => capa.nodos);
  const tiempos = useTiempos(nodos);

  // Geometría: franjas apiladas y nodos centrados dentro de cada una.
  const huecoY = vertical ? 80 : 58;
  const huecoX = vertical ? 34 : 76;
  const altoCapa = Math.min(vertical ? 300 : 240, (area.alto - huecoY * (capas.length - 1)) / capas.length);
  const y0 = (area.alto - (altoCapa * capas.length + huecoY * (capas.length - 1))) / 2;
  const rects = new Map<string, Rect>();
  capas.forEach((capa, c) => {
    const k = capa.nodos.length;
    const w = Math.min(380, (area.ancho - 56 - huecoX * (k - 1)) / k);
    const xInicial = (area.ancho - (w * k + huecoX * (k - 1))) / 2;
    capa.nodos.forEach((nodo, i) => {
      rects.set(nodo.id, {
        x: xInicial + i * (w + huecoX),
        y: y0 + c * (altoCapa + huecoY) + 44,
        w,
        h: altoCapa - 62,
        capa: c,
        orden: rects.size,
      });
    });
  });
  const rect = (id: string) => {
    const r = rects.get(id);
    if (!r) {
      throw new Error(`Conexión hacia un nodo que no existe: «${id}» (escena «${escena.id}»)`);
    }
    return r;
  };

  // Varias conexiones en el mismo borde de un nodo se reparten para no encimarse.
  const bordes = new Map<string, number[]>();
  const codos = new Map<string, number[]>();
  conexiones.forEach((conexion, i) => {
    const a = rect(conexion.de);
    const b = rect(conexion.a);
    if (a.capa === b.capa) {
      return;
    }
    const baja = b.capa > a.capa;
    for (const clave of [`${conexion.de}:${baja ? 'inf' : 'sup'}`, `${conexion.a}:${baja ? 'sup' : 'inf'}`]) {
      bordes.set(clave, [...(bordes.get(clave) ?? []), i]);
    }
    const tramo = `${Math.min(a.capa, b.capa)}-${Math.max(a.capa, b.capa)}`;
    codos.set(tramo, [...(codos.get(tramo) ?? []), i]);
  });
  const centro = (r: Rect) => r.x + r.w / 2;
  const ancla = (id: string, lado: string, i: number) => {
    const r = rect(id);
    const otro = (j: number) => centro(rect(conexiones[j].de === id ? conexiones[j].a : conexiones[j].de));
    const lista = [...(bordes.get(`${id}:${lado}`) ?? [])].sort((p, q) => otro(p) - otro(q));
    const paso = Math.min(48, (r.w * 0.6) / lista.length);
    return centro(r) + (lista.indexOf(i) - (lista.length - 1) / 2) * paso;
  };

  const trazos = conexiones.map((conexion, i) => {
    const a = rect(conexion.de);
    const b = rect(conexion.a);
    let puntos: Punto[];
    if (a.capa === b.capa) {
      const y = a.y + a.h / 2;
      puntos = a.x < b.x ? [[a.x + a.w + 4, y], [b.x - 8, y]] : [[a.x - 4, y], [b.x + b.w + 8, y]];
    } else {
      const baja = b.capa > a.capa;
      const xa = ancla(conexion.de, baja ? 'inf' : 'sup', i);
      const xb = ancla(conexion.a, baja ? 'sup' : 'inf', i);
      const ya = baja ? a.y + a.h + 4 : a.y - 4;
      const yb = baja ? b.y - 8 : b.y + b.h + 8;
      const tramo = codos.get(`${Math.min(a.capa, b.capa)}-${Math.max(a.capa, b.capa)}`) ?? [i];
      const ym = (ya + yb) / 2 + (tramo.indexOf(i) - (tramo.length - 1) / 2) * 14;
      puntos = Math.abs(xa - xb) < 2 ? [[xa, ya], [xa, yb]] : [[xa, ya], [xa, ym], [xb, ym], [xb, yb]];
    }
    const dicha = conexion.cuando ? marca(pista, conexion.cuando) : null;
    const inicio =
      dicha !== null ? Math.round(dicha * fps) : Math.max(tiempos[a.orden], tiempos[b.orden]) + 8;
    // El rótulo va a la mitad del tramo más largo.
    let rotulo: Punto = puntos[0];
    let mayor = -1;
    for (let j = 1; j < puntos.length; j++) {
      const longitud = Math.abs(puntos[j][0] - puntos[j - 1][0]) + Math.abs(puntos[j][1] - puntos[j - 1][1]);
      if (longitud > mayor) {
        mayor = longitud;
        // En un tramo horizontal corto el rótulo se sube para no tapar la flecha.
        const sube = puntos[j][1] === puntos[j - 1][1] && longitud < 160 ? 24 : 0;
        rotulo = [(puntos[j][0] + puntos[j - 1][0]) / 2, (puntos[j][1] + puntos[j - 1][1]) / 2 - sube];
      }
    }
    return {puntos, inicio, rotulo};
  });

  let contador = 0;
  return (
    <Marco>
      <div style={{position: 'absolute', left: area.x, top: area.y, width: area.ancho, height: area.alto}}>
        {capas.map((capa, c) => {
          const tinte = tono(capa.tono, ciclo[c % ciclo.length]);
          const primero = contador;
          contador += capa.nodos.length;
          return (
            <div key={c}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: y0 + c * (altoCapa + huecoY),
                  width: area.ancho,
                  height: altoCapa,
                  boxSizing: 'border-box',
                  borderRadius: 16,
                  border: `2px dashed ${alfa(tinte, 0.55)}`,
                  backgroundColor: alfa(tinte, 0.05),
                  opacity: progreso(frame, tiempos[primero] - 8),
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 20,
                    top: 9,
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: 2,
                    textTransform: 'uppercase',
                    color: tinte,
                  }}
                >
                  {capa.titulo}
                </div>
              </div>
              {capa.nodos.map((nodo, i) => {
                const r = rect(nodo.id);
                return (
                  <div
                    key={nodo.id}
                    style={{
                      position: 'absolute',
                      left: r.x,
                      top: r.y,
                      width: r.w,
                      height: r.h,
                      boxSizing: 'border-box',
                      borderRadius: 14,
                      border: `3px solid ${tinte}`,
                      backgroundColor: color.panel,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '8px 16px',
                      ...entrada(frame, tiempos[primero + i], 18),
                    }}
                  >
                    {nodo.icono ? <Icono nombre={nodo.icono} size={vertical ? 38 : 46} color={tinte} /> : null}
                    <div>
                      <div style={{fontSize: vertical ? 24 : 28, fontWeight: 700, lineHeight: 1.15}}>{nodo.titulo}</div>
                      {nodo.detalle ? (
                        <div style={{fontSize: vertical ? 19 : 21, color: color.tenue, lineHeight: 1.25, marginTop: 4}}>
                          {nodo.detalle}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
        <svg width={area.ancho} height={area.alto} style={{position: 'absolute', overflow: 'visible'}}>
          {trazos.map((trazo, i) => (
            <Flecha
              key={i}
              puntos={trazo.puntos}
              p={progreso(frame, trazo.inicio, 14)}
              punteada={conexiones[i].punteada}
              tono={color.texto}
              grosor={3}
            />
          ))}
        </svg>
        {trazos.map((trazo, i) =>
          conexiones[i].etiqueta ? (
            <Rotulo
              key={i}
              x={trazo.rotulo[0]}
              y={trazo.rotulo[1]}
              tono={color.texto}
              style={{opacity: progreso(frame, trazo.inicio + 8)}}
            >
              {conexiones[i].etiqueta}
            </Rotulo>
          ) : null,
        )}
      </div>
    </Marco>
  );
};
