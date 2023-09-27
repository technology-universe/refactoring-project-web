import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnergyFieldRoutingModule } from './energy-field-routing.module';
import { HideComponent } from './hide/hide.component';
import { CreateComponent } from './create/create.component';
import { MainComponent } from './main/main.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TableModule } from 'primeng/table';

@NgModule({
  declarations: [HideComponent, CreateComponent, MainComponent],
  imports: [
    CommonModule,
    EnergyFieldRoutingModule,
    SharedModule,
    ReusedModule,
    TableModule
  ]
})
export class EnergyFieldModule { }
