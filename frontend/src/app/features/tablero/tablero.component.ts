import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ETIQUETAS, Tablero } from '../../core/models';

const COLORES: Record<string, string> = {
  PENDIENTE: '#64748b',
  EN_PROGRESO: '#2563eb',
  FINALIZADO: '#15803d',
  ATRASADO: '#dc2626',
};

@Component({
  selector: 'app-tablero',
  standalone: false,
  templateUrl: './tablero.component.html',
})
export class TableroComponent implements OnInit {
  private api = inject(ApiService);

  datos = signal<Tablero | null>(null);
  error = signal('');

  /** Porciones del gráfico de dona por estado. */
  estados = computed(() => {
    const d = this.datos();
    if (!d) return [];
    return Object.entries(d.por_estado).map(([estado, total]) => ({
      estado,
      texto: ETIQUETAS[estado],
      total,
      color: COLORES[estado],
      porcentaje: d.total_proyectos ? Math.round((total * 100) / d.total_proyectos) : 0,
    }));
  });

  dona = computed(() => {
    let acumulado = 0;
    const tramos = this.estados().map((e) => {
      const desde = acumulado;
      acumulado += e.porcentaje;
      return `${e.color} ${desde}% ${acumulado}%`;
    });
    return tramos.length && acumulado ? `conic-gradient(${tramos.join(', ')})` : '#e2e8f0';
  });

  prioridades = computed(() => {
    const d = this.datos();
    if (!d) return [];
    const max = Math.max(1, ...Object.values(d.por_prioridad));
    return Object.entries(d.por_prioridad).map(([p, total]) => ({ texto: ETIQUETAS[p], total, ancho: (total * 100) / max }));
  });

  ngOnInit() {
    this.api.tablero().subscribe({
      next: (d) => this.datos.set(d),
      error: () => this.error.set('No se pudo cargar el tablero.'),
    });
  }
}
