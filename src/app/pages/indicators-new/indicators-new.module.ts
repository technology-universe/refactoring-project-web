import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { IndicatorsNewRoutingModule } from './indicators-new-routing.module';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { PlanningComponent } from './planning/planning.component';
import { TreeTableModule } from 'primeng/treetable';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TabViewModule } from 'primeng/tabview';

@NgModule({
  declarations: [PlanningComponent],
  imports: [
    CommonModule, 
    FormsModule,
    SharedModule, 
    ReusedModule, 
    DropdownModule,
    TableModule,
    TreeTableModule,
    DialogModule,
    TabViewModule,
    IndicatorsNewRoutingModule,
  ],      
})

export class IndicatorsNewModule { }
