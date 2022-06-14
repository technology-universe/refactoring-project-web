import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { AutoFormModule } from "@reused/auto-form/auto-form.module";
import { SurveyPlanRoutingModule } from "./survey-plan-routing.module";
import { SurveyPlanComponent } from "./survey-plan.component";
import { CreateComponent } from "./create/create.component";
import { DetailComponent } from "./detail/detail.component";
import { PlaceComponent } from "./place/place.component";
import { SurveyorComponent } from "./surveyor/surveyor.component";
import { MapComponent } from "./place/map/map.component";
import { SelectionWidgetComponent } from "./place/map/selection-widget/selection-widget.component";
import { PermissionModule } from "@app/pages/system-management/permission/permission.module";
import { AssignSurveyorModule } from "./surveyor/assign-surveyor/assign-surveyor.module";
import { LinkTableMngModule } from "../add-on-modules/link-table-mng/link-table-mng.module";
import { SurveyDataTableComponent } from './place/map/survey-data-table/survey-data-table.component';
import { PopupDataSurveyComponent } from "./place/map/popup-data/popup-data.component";
import { PopupExtendSurveyComponent } from "./place/map/popup-data/popup-extend/popup-extend.component";
import { AddSurveyorComponent } from "./place/map/popup-data/add-surveyor/add-surveyor.component";

@NgModule({
  declarations: [
    SurveyPlanComponent,
    CreateComponent,
    DetailComponent,
    PlaceComponent,
    SurveyorComponent,
    MapComponent,
    PopupExtendSurveyComponent,
    PopupDataSurveyComponent,
    SelectionWidgetComponent,
    SurveyDataTableComponent,
    AddSurveyorComponent
  ],
  imports: [
    CommonModule,
    SurveyPlanRoutingModule,
    AssignSurveyorModule,
    PermissionModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    LinkTableMngModule,
  ],
})
export class SurveyPlanModule {}
