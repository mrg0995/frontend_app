import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errMsg } from '../../core/api.service';
import { FavoritosService } from '../../core/favoritos.service';
import { ArticuloTarjeta } from '../../core/models';
import { ArticuloCard } from '../../shared/articulo-card/articulo-card';

/**
 * Mis favoritos (/favoritos): los artículos que he guardado con el corazón.
 */
@Component({
  selector: 'app-favoritos',
  imports: [RouterLink, ArticuloCard],
  templateUrl: './favoritos.html',
  styleUrl: './favoritos.css'
})

export class Favoritos implements OnInit {
  private favoritos = inject(FavoritosService);

  lista = signal<ArticuloTarjeta[]>([]);
  cargando = signal(true);
  error = signal('');

  visibles = computed(() => this.lista().filter(a => this.favoritos.ids().includes(a.id)));

  ngOnInit() {
    this.favoritos.getFavoritos().subscribe({
      next: lista => {
        this.lista.set(lista);
        this.cargando.set(false);
      },
      error: e => {
        this.error.set(errMsg(e));
        this.cargando.set(false);
      }
    });
  }
}
