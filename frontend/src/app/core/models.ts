export type Prioridad = 'ALTA' | 'MEDIA' | 'BAJA';
export type Estado = 'PENDIENTE' | 'EN_PROGRESO' | 'FINALIZADO';
export type EstadoVisual = Estado | 'ATRASADO';

export interface Cliente {
  id: number;
  nombre: string;
  empresa: string;
}

export interface ArchivoSimulado {
  nombre: string;
  tamano_kb: number;
}

export interface Entregable {
  id: number;
  proyecto: number;
  titulo: string;
  descripcion: string;
  fecha_entrega: string;
  estado: 'PENDIENTE' | 'ENTREGADO';
  atrasado: boolean;
  archivos: ArchivoSimulado[];
}

export interface Comentario {
  id: number;
  texto: string;
  creado: string;
}

export interface Proyecto {
  id: number;
  nombre: string;
  descripcion: string;
  cliente: number;
  cliente_nombre: string;
  prioridad: Prioridad;
  estado: Estado;
  estado_visual: EstadoVisual;
  fecha_inicio: string;
  fecha_limite: string;
  progreso: number;
  entregables?: Entregable[];
  comentarios?: Comentario[];
}

export interface Alerta {
  proyecto_id: number;
  proyecto: string;
  entregable: string;
  fecha: string;
  dias: number;
}

export interface Tablero {
  total_proyectos: number;
  progreso_promedio: number;
  por_estado: Record<EstadoVisual, number>;
  por_prioridad: Record<Prioridad, number>;
  atrasadas: Alerta[];
  proximas: Alerta[];
}

export const ETIQUETAS: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  EN_PROGRESO: 'En progreso',
  FINALIZADO: 'Finalizado',
  ATRASADO: 'Atrasado',
  ENTREGADO: 'Entregado',
  ALTA: 'Alta',
  MEDIA: 'Media',
  BAJA: 'Baja',
};

// Transiciones permitidas (las mismas que valida el backend)
export const TRANSICIONES: Record<Estado, Estado[]> = {
  PENDIENTE: ['EN_PROGRESO'],
  EN_PROGRESO: ['PENDIENTE', 'FINALIZADO'],
  FINALIZADO: ['EN_PROGRESO'],
};
