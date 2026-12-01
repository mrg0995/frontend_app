export interface Usuario {
    id: number;
    nombre_usuario: string;
    email: string;
    rol: 'usuario' | 'moderador' | 'administrador';
    foto_url?: string | null;
    ubicacion?: string | null;
}

export type EstadoConservacion = 'nuevo' | 'como_nuevo' | 'buen_estado' | 'aceptable';

export type EstadoArticulo = 'borrador' | 'publicado' | 'en_revision' | 'retirado' | 'vendido';

/**
 * Artículo tal como llega en los listados: búsqueda, inicio, Mis artículos y perfil público.
 * Es el formato «tarjeta» del contrato (docs/api.md).
 */
export interface ArticuloTarjeta {
    id: number;
    titulo: string;
    precio: number;
    estado_conservacion: EstadoConservacion;
    estado: EstadoArticulo;
    ubicacion: string | null;
    foto_portada: string | null;
    vendedor: { id: number; nombre_usuario: string };
}

/** Categoría de joya: Anillos, Collares… (GET /api/categorias) */
export interface Categoria {
    id: number;
    nombre: string;
}

/** Foto de un artículo. La de posicion 0 es la portada */
export interface Foto {
    id: number;
    url: string;
    posicion: number;
}

/** Artículo completo, como llega (GET /api/articulos/:id) y al editarlo */
export interface Articulo {
    id: number;
    titulo: string;
    descripcion: string;
    precio: number;
    estado_conservacion: EstadoConservacion;
    estado: EstadoArticulo;
    ubicacion: string | null;
    categoria: Categoria;
    vendedor: { id: number; nombre_usuario: string; foto_url: string | null; ubicacion: string | null };
    fotos: Foto[];
    fecha_creacion: string;
    fecha_actualizacion: string;
}

export const STATUS_LABEL: Record<string, string> = {
    borrador: 'Borrador',
    publicado: 'Publicado',
    en_revision: 'En revisión',
    retirado: 'Retirado',
    vendido: 'Vendido'
};

export const CONDITION_LABEL: Record<string, string> = {
    nuevo: 'Nuevo',
    como_nuevo: 'Como nuevo',
    buen_estado: 'Buen estado',
    aceptable: 'Aceptable'
};

export const CONDITIONS = Object.entries(CONDITION_LABEL).map(([value, label]) => ({ value, label }));

export const ROLE_LABEL: Record<string, string> = {
    usuario: 'Usuario',
    moderador: 'Moderador',
    administrador: 'Administrador'
};

export const REPORT_TYPE_LABEL: Record<string, string> = {
    articulo: 'Artículo',
    usuario: 'Usuario',
    conversacion: 'Conversación'
};

/** Acciones de moderación: el texto del botón o la etiqueta del historial */
export const ACCION_LABEL: Record<AccionModeracion, string> = {
    mantener: 'Mantener',
    retirar: 'Retirar el artículo',
    avisar_usuario: 'Avisar al usuario',
    bloquear_usuario: 'Bloquear al usuario'
};

export type TipoReporte = 'articulo' | 'usuario' | 'conversacion';
export type EstadoReporte = 'pendiente' | 'resuelto';
export type AccionModeracion = 'mantener' | 'retirar' | 'avisar_usuario' | 'bloquear_usuario';

/** Usuario resumido (id y nombre) que aparece dentro de los reportes */
export interface UsuarioResumen {
  id: number;
  nombre_usuario: string;
}

/** Lo reportado: solo viene una de las tres claves, según el tipo */
export interface DestinoReporte {
  articulo?: { id: number; titulo: string; estado: EstadoArticulo; foto_portada: string | null };
  usuario?: { id: number; nombre_usuario: string; foto_url: string | null };
  conversacion?: {
    id: number;
    articulo: { id: number; titulo: string };
    comprador: UsuarioResumen;
    vendedor: UsuarioResumen;
  };
}

/** La decisión de un moderador sobre un reporte */
export interface AccionReporte {
  id: number;
  accion: AccionModeracion;
  comentario: string;
  moderador: UsuarioResumen;
  fecha_creacion: string;
}

/** Reporte con los datos del panel de moderación (docs/api.md, «Objeto reporte de moderación») */
export interface ReporteModeracion {
  id: number;
  tipo: TipoReporte;
  id_articulo: number | null;
  id_usuario_reportado: number | null;
  id_conversacion: number | null;
  motivo: string;
  estado: EstadoReporte;
  fecha_creacion: string;
  denunciante: UsuarioResumen;
  destino: DestinoReporte;
  afectado: UsuarioResumen & { bloqueado: boolean };
  otros_pendientes: number;
  accion: AccionReporte | null;
  mensajes?: Mensaje[];
}

export interface DecisionHistorial extends AccionReporte {
  reporte: Pick<ReporteModeracion, 'id' | 'tipo' | 'motivo' | 'destino' | 'afectado'>;
}

export interface Mensaje {
  id: number;
  id_conversacion: number;
  id_emisor: number;
  texto: string;
  leido: boolean;
  fecha_creacion: string;
}

export interface Conversacion {
  id: number;
  articulo: {
    id: number;
    titulo: string;
    precio: number;
    estado: EstadoArticulo;
    foto_portada: string | null;
  };
  otro_usuario: { id: number; nombre_usuario: string; foto_url: string | null };
  soy: 'comprador' | 'vendedor';
  ultimo_mensaje: { texto: string; id_emisor: number; fecha_creacion: string } | null;
  sin_leer: number;
  fecha_creacion: string;
}
