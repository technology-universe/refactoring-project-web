import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { AutoFormModule } from "@reused/auto-form/auto-form.module";
import { AssignSurveyorComponent } from "./assign-surveyor.component";
import { CreateSurveyorComponent } from "./create-surveyor/create-surveyor.component";

@NgModule({
  declarations: [
    AssignSurveyorComponent,
    CreateSurveyorComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
  exports: [
    AssignSurveyorComponent,
    CreateSurveyorComponent
  ]
})
export class AssignSurveyorModule {}
