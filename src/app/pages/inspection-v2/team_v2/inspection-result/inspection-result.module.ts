import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { InspectionResultRoutingModule } from './inspection-result-routing.module';
import { TargetSelectionComponent } from './target-selection/target-selection.component';
import { TargetResultComponent } from './target-result/target-result.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { HandleViolationComponent } from './handle-violation/handle-violation.component';
import { DocumentInformationComponent } from './document-information/document-information.component';
import { HandleDisciplineComponent } from './handle-discipline/handle-discipline.component';
import { HandleCriminalComponent } from './handle-criminal/handle-criminal.component';
import { ConfigModalComponent } from './handle-criminal/config-modal/config-modal.component';
@NgModule({
  declarations: [MainComponent, TargetSelectionComponent, TargetResultComponent, HandleViolationComponent, DocumentInformationComponent, HandleDisciplineComponent, HandleCriminalComponent, ConfigModalComponent],
  imports: [
    CommonModule,
    InspectionResultRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class InspectionResultModule { }
