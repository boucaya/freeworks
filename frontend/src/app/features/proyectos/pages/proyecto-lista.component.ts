import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { ApiService } from '../../../core/api.service';
import { Cliente, Proyecto } from '../../../core/models';

@Component({
  selector: 'app-proyecto-lista',
  standalone: false,
  templateUrl: './proyecto-lista.component.html',
})
export class ProyectoListaComponent implements OnInit {
  private api = inject(ApiService);

  pestanas = [
    { valor: '', texto: 'Todos' },
    { valor: 'EN_PROGRESO', texto: 'Activos' },
    { valor: 'PENDIENTE', texto: 'Pendientes' },
    { valor: 'FINALIZADO', texto: 'Entregados' },
    { valor: 'ATRASADO', texto: 'Atrasados' },
  ];
  proyectos = signal<Proyecto[]>([]);
  clientes = signal<Cliente[]>([]);
  cargando = signal(true);
  error = signal('');

  filtros = inject(FormBuilder).nonNullable.group({
    estado: '',
    search: '',
    cliente: '',
    prioridad: '',
    fecha_desde: '',
    fecha_hasta: '',
  });

  ngOnInit() {
    this.api.clientes().subscribe((c) => this.clientes.set(c));
    this.filtros.valueChanges.pipe(debounceTime(300)).subscribe(() => this.buscar());
    this.buscar();
  }

  buscar() {
    this.cargando.set(true);
    this.api.proyectos(this.filtros.getRawValue()).subscribe({
      next: (p) => {
        this.proyectos.set(p);
        this.error.set('');
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los proyectos.');
        this.cargando.set(false);
      },
    });
  }

  limpiar() {
    this.filtros.reset();
  }
}
