import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommerFieldRoutingModule } from './commer-field-routing.module';
import { MainComponent } from './main/main.component';
import { HideComponent } from './hide/hide.component';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TableModule } from 'primeng/table';

@NgModule({
  declarations: [MainComponent, HideComponent, CreateComponent],
  imports: [
    CommonModule,
    CommerFieldRoutingModule,
    SharedModule,
    ReusedModule,
    TableModule
  ]
})
export class CommerFieldModule { }
