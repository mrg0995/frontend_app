import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminUsuariosService } from './admin-usuarios.service';
import { AuthService } from '../../../core/auth.service';
import { RolUsuario, UsuarioAdmin } from './admin-usuarios.models';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-usuarios.component.html',
  styleUrl: './admin-usuarios.component.css',
})
export class AdminUsuariosComponent {
  private readonly adminUsuariosService = inject(AdminUsuariosService);
  private readonly authService = inject(AuthService);

  readonly roles: RolUsuario[] = ['usuario', 'moderador', 'administrador'];

  readonly usuarios = signal<UsuarioAdmin[]>([]);
  readonly total = signal<number>(0);
  readonly pagina = signal<number>(1);
  readonly porPagina = signal<number>(12);
  readonly cargando = signal<boolean>(false);
  readonly mensajeError = signal<string | null>(null);
  readonly mensajeExito = signal<string | null>(null);

  readonly q = signal<string>('');
  readonly rolFiltro = signal<'' | RolUsuario>('');
  readonly bloqueadoFiltro = signal<'' | 'true' | 'false'>('');
  readonly eliminadoFiltro = signal<'' | 'true' | 'false'>('');

  readonly idAdminActual = this.authService.getUsuarioActualId();
  readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.porPagina()))
  );

  constructor() {
    this.cargarUsuarios();
  }

  estaBloqueado(usuario: UsuarioAdmin): boolean {
    return Boolean(usuario.bloqueado);
  }

  estaEliminado(usuario: UsuarioAdmin): boolean {
    return Boolean(usuario.eliminado);
  }

  esMiUsuario(usuario: UsuarioAdmin): boolean {
    return this.idAdminActual !== null && Number(usuario.id) === Number(this.idAdminActual);
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.mensajeError.set(null);

    this.adminUsuariosService
      .listarUsuarios({
        q: this.q(),
        rol: this.rolFiltro(),
        bloqueado: this.bloqueadoFiltro(),
        eliminado: this.eliminadoFiltro(),
        pagina: this.pagina(),
        por_pagina: this.porPagina(),
      })
      .subscribe({
        next: (res) => {
          this.usuarios.set(res.usuarios);
          this.total.set(res.total);
          this.pagina.set(res.pagina);
          this.cargando.set(false);
        },
        error: (err) => {
          this.cargando.set(false);
          this.mensajeError.set(err?.error?.message || 'Error al cargar los usuarios.');
        },
      });
  }

  buscar(): void {
    this.pagina.set(1);
    this.cargarUsuarios();
  }

  cambiarPagina(nuevaPagina: number): void {
    if (nuevaPagina < 1 || nuevaPagina > this.totalPaginas() || nuevaPagina === this.pagina()) {
      return;
    }
    this.pagina.set(nuevaPagina);
    this.cargarUsuarios();
  }

  onCambiarRol(usuario: UsuarioAdmin, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const nuevoRol = select.value as RolUsuario;

    if (nuevoRol === usuario.rol) return;

    const confirmado = window.confirm(
      `¿Cambiar el rol de "${usuario.nombre_usuario}" de "${usuario.rol}" a "${nuevoRol}"?`
    );
    if (!confirmado) {
      select.value = usuario.rol;
      return;
    }

    this.mensajeError.set(null);
    this.mensajeExito.set(null);

    this.adminUsuariosService.cambiarRol(usuario.id, nuevoRol).subscribe({
      next: (res) => {
        this.mensajeExito.set(res.message || 'Rol actualizado.');
        this.cargarUsuarios();
      },
      error: (err) => {
        select.value = usuario.rol;
        this.mensajeError.set(err?.error?.message || 'No se pudo cambiar el rol.');
      },
    });
  }

  onToggleBloqueo(usuario: UsuarioAdmin): void {
    const bloqueadoActual = this.estaBloqueado(usuario);
    const nuevoEstado = !bloqueadoActual;
    const accionTexto = nuevoEstado ? 'bloquear' : 'desbloquear';

    const confirmado = window.confirm(
      `¿Seguro que quieres ${accionTexto} a "${usuario.nombre_usuario}"?`
    );
    if (!confirmado) return;

    this.mensajeError.set(null);
    this.mensajeExito.set(null);

    this.adminUsuariosService.cambiarBloqueo(usuario.id, nuevoEstado).subscribe({
      next: (res) => {
        this.mensajeExito.set(res.message || 'Estado de bloqueo actualizado.');
        this.cargarUsuarios();
      },
      error: (err) => {
        this.mensajeError.set(err?.error?.message || 'No se pudo actualizar el bloqueo.');
      },
    });
  }

  onBorrarUsuario(usuario: UsuarioAdmin): void {
    const confirmado = window.confirm(
      `¿Seguro que quieres eliminar a "${usuario.nombre_usuario}"? No podrá volver a iniciar sesión.`
    );
    if (!confirmado) return;

    this.mensajeError.set(null);
    this.mensajeExito.set(null);

    this.adminUsuariosService.borrarUsuario(usuario.id).subscribe({
      next: (res) => {
        this.mensajeExito.set(res.message || 'Usuario eliminado.');
        this.cargarUsuarios();
      },
      error: (err) => {
        this.mensajeError.set(err?.error?.message || 'No se pudo eliminar el usuario.');
      },
    });
  }
}