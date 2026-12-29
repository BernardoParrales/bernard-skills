// Registro de tipos de escena: "tipo" del guion -> componente.
// Para agregar un tipo nuevo: define su tipo en src/guion.ts, crea el componente y regístralo aquí.
import type {ComponentType} from 'react';
import type {Escena} from '../guion';
import {Arquitectura} from './Arquitectura';
import {Checklist} from './Checklist';
import {Cifra} from './Cifra';
import {Cita} from './Cita';
import {Comparacion} from './Comparacion';
import {Dibujos} from './Dibujos';
import {Flujo} from './Flujo';
import {Imagen} from './Imagen';
import {Cierre, Portada} from './Portada';
import {Puntos} from './Puntos';
import {Recorrido} from './Recorrido';
import {Tarjetas} from './Tarjetas';

export const tipos: Record<Escena['tipo'], ComponentType> = {
  portada: Portada,
  cifra: Cifra,
  puntos: Puntos,
  flujo: Flujo,
  arquitectura: Arquitectura,
  comparacion: Comparacion,
  tarjetas: Tarjetas,
  checklist: Checklist,
  cita: Cita,
  imagen: Imagen,
  recorrido: Recorrido,
  dibujo: Dibujos,
  cierre: Cierre,
};
