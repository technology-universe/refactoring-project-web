import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkStepperModule } from '@angular/cdk/stepper';
import { NgStepperModule } from 'angular-ng-stepper';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MajorHandlingRoutingModule } from './major-handling-routing.module';
import { MajorHandlingComponent } from './major-handling.component';
import { ProcessStepperComponent } from './reused/process-stepper/process-stepper.component';

@NgModule({
  declarations: [MajorHandlingComponent, ProcessStepperComponent],
  imports: [
    CommonModule,
    MajorHandlingRoutingModule,
    CdkStepperModule,
    NgStepperModule,
    SharedModule,
    ReusedModule
  ],
  exports: [
    ProcessStepperComponent
  ]
})
export class MajorHandlingModule { }
