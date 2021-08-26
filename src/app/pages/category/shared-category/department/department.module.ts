import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeTableModule } from 'primeng/treetable';
import { DepartmentRoutingModule } from './department-routing.module';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    TreeTableModule,
    DepartmentRoutingModule
  ]
})
export class DepartmentModule { }
