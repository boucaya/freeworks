import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BarraLateralComponent } from './barra-lateral.component';

/** Diseño general de la aplicación. Se importa una sola vez en AppModule. */
@NgModule({
  declarations: [BarraLateralComponent],
  imports: [RouterModule],
  exports: [BarraLateralComponent],
})
export class CoreModule {}
