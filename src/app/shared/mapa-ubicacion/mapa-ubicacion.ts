import { Component, ElementRef, OnDestroy, afterRenderEffect, computed, input, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { buscarProvincia } from '../../core/provincias';

/** Radio del círculo en metros: zona aproximada, nunca la dirección exacta */
const RADIO_METROS = 5000;

/**
 * Mapa con la zona aproximada de una ubicación (un círculo sobre la ciudad).
 * Uso: <app-mapa-ubicacion [ubicacion]="a.ubicacion" />
 *
 * - Si la ubicación viene vacía o no está en core/provincias.ts, no se pinta nada.
 * - Usa Leaflet con los mapas de OpenStreetMap (gratis, sin clave). La atribución sale abajo a la derecha.
 */
@Component({
  selector: 'app-mapa-ubicacion',
  templateUrl: './mapa-ubicacion.html',
  styleUrl: './mapa-ubicacion.css'
})
export class MapaUbicacion implements OnDestroy {
  readonly ubicacion = input<string | null | undefined>();

  protected readonly provincia = computed(() => buscarProvincia(this.ubicacion()));

  private contenedor = viewChild<ElementRef<HTMLDivElement>>('mapa');
  private mapa?: L.Map;

  constructor() {
    // Se crea cuando el HTML ya está pintado (el contenedor tiene tamaño) y se rehace si cambia la ubicación
    afterRenderEffect(() => {
      const elemento = this.contenedor()?.nativeElement;
      const provincia = this.provincia();
      this.destruir();
      if (!elemento || !provincia) return;

      const centro: L.LatLngExpression = [provincia.lat, provincia.lng];
      // setView antes de nada: el círculo necesita un mapa con vista para calcular sus límites
      this.mapa = L.map(elemento, { scrollWheelZoom: false }).setView(centro, 11);

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(this.mapa);

      // Colores de la paleta de rejoya (styles.css)
      const estilos = getComputedStyle(document.documentElement);
      const dorado = estilos.getPropertyValue('--color-accent').trim() || '#c9a227';

      const circulo = L.circle(centro, {
        radius: RADIO_METROS,
        color: dorado,
        weight: 2,
        fillColor: dorado,
        fillOpacity: 0.25
      }).addTo(this.mapa);

      this.mapa.fitBounds(circulo.getBounds(), { padding: [24, 24] });
    });
  }

  ngOnDestroy() {
    this.destruir();
  }

  private destruir() {
    this.mapa?.remove();
    this.mapa = undefined;
  }
}
