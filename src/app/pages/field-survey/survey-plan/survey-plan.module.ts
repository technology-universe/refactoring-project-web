import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@reused/auto-form/auto-form.module';
import { SurveyPlanRoutingModule } from './survey-plan-routing.module';
import { SurveyPlanComponent } from './survey-plan.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';


@NgModule({
  declarations: [SurveyPlanComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    SurveyPlanRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class SurveyPlanModule { }
