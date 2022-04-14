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
import { PopupComponent } from "./place/map/popup/popup.component";
import { SelectionWidgetComponent } from "./place/map/selection-widget/selection-widget.component";
import { SurveyorListComponent } from "./surveyor/surveyor-list/surveyor-list.component";

@NgModule({
  declarations: [
    SurveyPlanComponent,
    CreateComponent,
    DetailComponent,
    PlaceComponent,
    SurveyorComponent,
    MapComponent,
    PopupComponent,
    SelectionWidgetComponent,
    SurveyorListComponent
  ],
  imports: [
    CommonModule,
    SurveyPlanRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class SurveyPlanModule {}
