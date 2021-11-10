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

// import { ExtendedManagementComponent } from './extended-management.component';
// import { MapsComponent } from './selection-header/maps/maps.component';
// import { PopupComponent } from './selection-header/maps/popup/popup.component';
// import { SelectionExtendedComponent } from './selection-extended/selection-extended.component';
// import { FormComponent } from './selection-header/form/form.component';
// import { SelectionHeaderComponent } from './selection-header/selection-header.component';
// import { SelecboxSingleChoiceComponent } from './selection-header/form/selecbox-single-choice/selecbox-single-choice.component';
// import { SelecboxMultiChoiceComponent } from './selection-header/form/selecbox-multi-choice/selecbox-multi-choice.component';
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
