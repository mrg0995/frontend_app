import { Component, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth.service';
import { errMsg } from '../../core/api.service';
import { MAX_MOTIVO, ReportesService } from '../../core/reportes.service';
import { TipoReporte } from '../../core/models';

/** Qué se reporta, para los textos de la ventana */
const NOMBRE: Record<TipoReporte, string> = {
    articulo: 'este artículo',
    usuario: 'a este usuario',
    conversacion: 'esta conversación'
};

/** Ejemplo de motivo que se ve en el campo vacío */
const EJEMPLO: Record<TipoReporte, string> = {
    articulo: 'Por ejemplo: las fotos no son del artículo',
    usuario: 'Por ejemplo: me pidió pagar fuera de la web',
    conversacion: 'Por ejemplo: mensajes ofensivos o insistentes'
};

/**
 * Botón «Reportar» con su ventana para escribir el motivo.
 * Uso: <app-reportar tipo="articulo" [idDestino]="a.id" />
 *
 * - Sin sesión no se muestra.
 * - Ocultarlo en lo tuyo (tu artículo, tu perfil) lo decide la página que lo usa.
 * - Al enviarlo bien, el botón pasa a «Reportado» y queda desactivado.
 */
@Component({
    selector: 'app-reportar',
    templateUrl: './reportar.html',
    styleUrl: './reportar.css'
})
export class Reportar {
    private reportes = inject(ReportesService);
    protected auth = inject(AuthService);

    readonly tipo = input.required<TipoReporte>();
    readonly idDestino = input.required<number>();

    /** true: botón de tamaño normal (como «Contactar»); por defecto, pequeño */
    readonly grande = input(false);

    private dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

    protected readonly max = MAX_MOTIVO;
    protected readonly que = computed(() => NOMBRE[this.tipo()]);
    protected readonly ejemplo = computed(() => EJEMPLO[this.tipo()]);

    readonly motivo = signal('');
    readonly enviando = signal(false);
    readonly error = signal('');
    /** true cuando el back ha guardado el reporte */
    readonly enviado = signal(false);

    abrir() {
        this.motivo.set('');
        this.error.set('');
        this.dialogo().nativeElement.showModal();
    }

    cerrar() {
        this.dialogo().nativeElement.close();
    }

    escribir(evento: Event) {
        this.motivo.set((evento.target as HTMLTextAreaElement).value);
        this.error.set('');
    }

    enviar() {
        const motivo = this.motivo().trim();
        if (!motivo) {
            this.error.set('Escribe el motivo del reporte.');
            return;
        }
        if (motivo.length > MAX_MOTIVO) {
            this.error.set(`El motivo no puede tener más de ${MAX_MOTIVO} caracteres.`);
            return;
        }

        this.enviando.set(true);
        this.error.set('');
        this.reportes.crear(this.tipo(), this.idDestino(), motivo).subscribe({
            next: () => {
                this.enviando.set(false);
                this.enviado.set(true);
            },
            error: (e: HttpErrorResponse) => {
                this.enviando.set(false);
                // 409: ya hay un reporte suyo pendiente, así que para el usuario cuenta como reportado
                if (e.status === 409) {
                    this.enviado.set(true);
                }
                this.error.set(e.status === 409 ? 'Ya lo habías reportado. Un moderador lo está revisando.' : errMsg(e));
            }
        });
    }
}
