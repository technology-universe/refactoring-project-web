import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MajorHandlingRoutingModule } from './major-handling-routing.module';
import { MajorHandlingComponent } from './major-handling.component';
import { ProcessStepperComponent } from './reused/process-stepper/process-stepper.component';
import { DocsStatusComponent } from './reused/docs-status/docs-status.component';
import { StatusDocIdComponent } from './reused/status-doc-id/status-doc.component';

@NgModule({
  declarations: [MajorHandlingComponent, ProcessStepperComponent, DocsStatusComponent,StatusDocIdComponent],
  imports: [
    CommonModule,
    MajorHandlingRoutingModule,
    SharedModule,
    ReusedModule
  ],
  exports: [
    ProcessStepperComponent,
    DocsStatusComponent,
    StatusDocIdComponent
  ]
})
export class MajorHandlingModule { }
