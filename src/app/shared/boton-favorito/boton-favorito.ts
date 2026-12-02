import { Component, computed, inject, input, signal } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { FavoritosService } from '../../core/favoritos.service';
import { EstadoArticulo } from '../../core/models';

/**
 * Corazón para guardar o quitar un artículo de favoritos.
 * No sale sin sesión ni en mis propios artículos. En un artículo vendido solo sale si ya lo tenía
 * guardado, para poder quitarlo (el back solo deja guardar los publicados).
 */
@Component({
  selector: 'app-boton-favorito',
  templateUrl: './boton-favorito.html',
  styleUrl: './boton-favorito.css',
})

export class BotonFavorito {
  articulo = input.required<{ id: number; estado: EstadoArticulo; vendedor: { id: number } }>();
  conTexto = input(false);

  private auth = inject(AuthService);
  private favoritos = inject(FavoritosService);

  protected readonly marcado = computed(() => this.favoritos.ids().includes(this.articulo().id));

  protected readonly visible = computed(() => {
    const a = this.articulo();
    return this.auth.isLogged() && a.vendedor.id !== this.auth.user()?.id && (a.estado === 'publicado' || this.marcado());
  });

  protected readonly enviando = signal(false);

  cambiar() {
    this.enviando.set(true);
    const id = this.articulo().id;
    const peticion = this.marcado() ? this.favoritos.quitar(id) : this.favoritos.guardar(id);
    peticion.subscribe({
      next: () => this.enviando.set(false),
      error: () => this.enviando.set(false)
    });
  }
}
