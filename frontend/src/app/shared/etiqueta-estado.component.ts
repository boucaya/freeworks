import { Component, computed, input } from '@angular/core';
import { ETIQUETAS } from '../core/models';

/** Etiqueta de color para estados y prioridades. */
@Component({
  selector: 'app-etiqueta',
  standalone: false,
  template: `<span [class]="'etiqueta etiqueta--' + valor().toLowerCase()">{{ texto() }}</span>`,
})
export class EtiquetaEstadoComponent {
  valor = input.required<string>();
  texto = computed(() => ETIQUETAS[this.valor()] ?? this.valor());
}
