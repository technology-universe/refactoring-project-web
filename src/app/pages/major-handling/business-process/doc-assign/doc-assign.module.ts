import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocAssignRoutingModule } from './doc-assign-routing.module';
import { DocAssignComponent } from './doc-assign.component';
import { MajorHandlingModule } from '../../major-handling.module';

@NgModule({
  declarations: [DocAssignComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DocAssignRoutingModule,
    MajorHandlingModule
  ]
})
export class DocAssignModule { }
