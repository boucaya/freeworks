import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { TableroComponent } from './tablero.component';

@NgModule({
  declarations: [TableroComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: TableroComponent, title: 'Tablero · FreeWorks' }])],
})
export class TableroModule {}
