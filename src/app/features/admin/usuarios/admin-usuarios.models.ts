export type RolUsuario = 'usuario' | 'moderador' | 'administrador';

export interface UsuarioAdmin {
  id: number;
  nombre_usuario: string;
  email: string;
  rol: RolUsuario;
  bloqueado: boolean | number;
  eliminado: boolean | number;
  foto_url?: string | null;
  ubicacion?: string | null;
  fecha_creacion?: string;
}

export interface FiltrosUsuariosAdmin {
  q?: string;
  rol?: '' | RolUsuario;
  bloqueado?: '' | 'true' | 'false';
  eliminado?: '' | 'true' | 'false';
  pagina?: number;
  por_pagina?: number;
}

export interface RespuestaUsuariosAdmin {
  usuarios: UsuarioAdmin[];
  total: number;
  pagina: number;
  por_pagina: number;
}