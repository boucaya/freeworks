import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { ProyectoTarjetaComponent } from './components/proyecto-tarjeta.component';
import { ProyectoListaComponent } from './pages/proyecto-lista.component';
import { ProyectosRoutingModule } from './proyectos-routing.module';

@NgModule({
  declarations: [
    ProyectoListaComponent,
    ProyectoTarjetaComponent,
  ],
  imports: [SharedModule, ProyectosRoutingModule],
})
export class ProyectosModule {}
