import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { ProyectoTarjetaComponent } from './components/proyecto-tarjeta.component';
import { ProyectoFormularioComponent } from './pages/proyecto-formulario.component';
import { ProyectoListaComponent } from './pages/proyecto-lista.component';
import { ProyectosRoutingModule } from './proyectos-routing.module';

@NgModule({
  declarations: [
    ProyectoListaComponent,
    ProyectoFormularioComponent,
    ProyectoTarjetaComponent,
  ],
  imports: [SharedModule, ProyectosRoutingModule],
})
export class ProyectosModule {}
