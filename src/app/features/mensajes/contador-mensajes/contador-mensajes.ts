import { Component, effect, inject, OnInit, signal, untracked } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { MensajesService } from '../mensajes.service';
import { SocketService } from '../../../core/socket.service';
import { AuthService } from '../../../core/auth.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-contador-mensajes',
    template: `
    @if (total() > 0) {
      <span class="contador-mensajes">{{ total() > 99 ? '99+' : total() }}</span>
    }
  `,
  styles: `
    /* Igual que el contador de Avisos */
    .contador-mensajes {
      display: inline-block;
      min-width: 1rem;
      padding: 0 0.2rem;
      border-radius: 999px;
      background: var(--color-error);
      color: #fff;
      font-size: 0.65rem;
      line-height: 1.1rem;
      text-align: center;
    }
  `
})
export class ContadorMensajes implements OnInit {
  private mensajes = inject(MensajesService);
  private socket = inject(SocketService);
  private auth = inject(AuthService);
  private router = inject(Router);

  total = signal(0);

  constructor() {
    // Con cada mensaje nuevo ajeno, se pide el total real al back
    effect(() => {
      const msg = this.socket.ultimoMensaje();
      if (!msg) return;
      untracked(() => {
        if (msg.id_emisor !== this.auth.getUsuarioActualId()) {
          this.recargar();
        }
      });
    });

    // Al abrir un chat, el back marca sus mensajes como leídos: se pide en cuanto termina
    effect(() => {
      if (this.mensajes.leidas() === 0) return;
      untracked(() => this.recargar());
    });

    // Al navegar (por ejemplo al abrir o salir de un chat) se vuelve a pedir
    this.router.events.pipe(takeUntilDestroyed()).subscribe(e => {
      if (e instanceof NavigationEnd) this.recargar();
    });
  }

  ngOnInit() {
    this.recargar();
  }

  private recargar() {
    if (!this.auth.isLogged()) return;
    this.mensajes.getSinLeer().subscribe({
      next: n => this.total.set(n),
      error: () => {}
    });
  }
}
