import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { EntregableItemComponent } from './components/entregable-item.component';
import { ProyectoTarjetaComponent } from './components/proyecto-tarjeta.component';
import { ProyectoDetalleComponent } from './pages/proyecto-detalle.component';
import { ProyectoFormularioComponent } from './pages/proyecto-formulario.component';
import { ProyectoListaComponent } from './pages/proyecto-lista.component';
import { ProyectosRoutingModule } from './proyectos-routing.module';

@NgModule({
  declarations: [
    ProyectoListaComponent,
    ProyectoFormularioComponent,
    ProyectoDetalleComponent,
    ProyectoTarjetaComponent,
    EntregableItemComponent,
  ],
  imports: [SharedModule, ProyectosRoutingModule],
})
export class ProyectosModule {}
