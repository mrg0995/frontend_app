import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Categorias } from '../../../core/categorias';
import { Categoria } from '../../../core/models';

@Component({
  selector: 'app-categorias-admin',
  imports: [RouterLink],
  templateUrl: './categorias-admin.html',
  styleUrl: './categorias-admin.css'
})
export class CategoriasAdmin implements OnInit {
  private categorias = inject(Categorias);

  /** Lista; null mientras carga */
  lista = signal<Categoria[] | null>(null);
  /** Mensaje de error del back (400, 404, 409...) */
  error = signal<string | null>(null);
  ok = signal<string | null>(null);
  /** Id de la categoría que se está editando; null si ninguna */
  editandoId = signal<number | null>(null);

  ngOnInit() {
    this.recargar();
  }

  private recargar() {
    this.categorias.getCategorias().subscribe(l => this.lista.set(l));
  }

  private alError(e: HttpErrorResponse) {
    this.ok.set(null);
    this.error.set(e.error?.message ?? 'No se pudo completar la operación');
  }

  private alOk(mensaje: string) {
    this.error.set(null);
    this.ok.set(mensaje);
    this.editandoId.set(null);
    this.recargar();
  }

  crear(nombre: string, input: HTMLInputElement) {
    this.categorias.crear(nombre).subscribe({
      next: r => { input.value = ''; this.alOk(r.message); },
      error: e => this.alError(e)
    });
  }

  empezarEdicion(c: Categoria) {
    this.error.set(null);
    this.ok.set(null);
    this.editandoId.set(c.id);
  }

  cancelar() {
    this.editandoId.set(null);
  }

  guardar(c: Categoria, nombre: string) {
    this.categorias.editar(c.id, nombre).subscribe({
      next: r => this.alOk(r.message),
      error: e => this.alError(e)
    });
  }

  borrar(c: Categoria) {
    if (!confirm(`¿Borrar la categoría «${c.nombre}»?`)) return;
    this.categorias.borrar(c.id).subscribe({
      next: r => this.alOk(r.message),
      error: e => this.alError(e)
    });
  }
}