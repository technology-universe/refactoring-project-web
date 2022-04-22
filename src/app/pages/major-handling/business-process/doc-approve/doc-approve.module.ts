import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocApproveRoutingModule } from './doc-approve-routing.module';
import { DocApproveComponent } from './doc-approve.component';
import { MajorHandlingModule } from '../../major-handling.module';
import { DocumentManagementModule } from '../../document-management/document-management.module';

@NgModule({
  declarations: [DocApproveComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DocApproveRoutingModule,
    MajorHandlingModule,
    DocumentManagementModule
  ]
})
export class DocApproveModule { }
