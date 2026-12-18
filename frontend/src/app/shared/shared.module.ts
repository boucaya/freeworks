import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BarraProgresoComponent } from './barra-progreso.component';
import { CampoErrorComponent } from './campo-error.component';
import { EtiquetaEstadoComponent } from './etiqueta-estado.component';

const COMPONENTES = [BarraProgresoComponent, EtiquetaEstadoComponent, CampoErrorComponent];

/** Componentes reutilizables y módulos comunes para las funcionalidades. */
@NgModule({
  declarations: COMPONENTES,
  imports: [CommonModule],
  exports: [...COMPONENTES, CommonModule, ReactiveFormsModule, RouterModule],
})
export class SharedModule {}
