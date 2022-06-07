import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { PlanningResultsComponent } from './planning-results.component';
import { PlanningResultsRoutingModule } from './planning-results-routing.module';
import { SelectionExtendedZoningComponent } from './selection-extended-zoning/selection-extended-zoning.component';
import { SelectionHeaderZoningComponent } from './selection-header-zoning/selection-header-zoning.component';
import { FormComponent } from './selection-header-zoning/form/form.component';
import { MapPlanningResultsComponent } from './selection-header-zoning/map/map.component';
import { ZoningManagementModule } from '../zoning-management.module';


@NgModule({
  declarations: [PlanningResultsComponent, SelectionExtendedZoningComponent, SelectionHeaderZoningComponent, FormComponent, MapPlanningResultsComponent],
  imports: [
    CommonModule,
    PlanningResultsRoutingModule,
    SharedModule,
    ReusedModule,
    ZoningManagementModule
  ]
})
export class PlanningResultsModule { }
