import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InsFieldRoutingModule } from './ins-field-routing.module';
import { CreateComponent } from './create/create.component';
import { HideComponent } from './hide/hide.component';
import { MainComponent } from './main/main.component';
import { TableModule } from 'primeng/table';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';


@NgModule({
  declarations: [MainComponent, CreateComponent, HideComponent],
  imports: [
    CommonModule,
    InsFieldRoutingModule,
    SharedModule,
    ReusedModule,
    TableModule
  ]
})
export class InsFieldModule { }
