import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocAssignRoutingModule } from './doc-assign-routing.module';
import { DocAssignComponent } from './doc-assign.component';
import { MajorHandlingModule } from '../../major-handling.module';
import { StatusDocComponent } from './reused/status-doc/status-doc.component';
import { ModalAssignComponent } from './reused/modal-assign/modal-assign.component';
import { DocumentManagementModule } from '../../document-management/document-management.module';

@NgModule({
  declarations: [DocAssignComponent, StatusDocComponent, ModalAssignComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DocAssignRoutingModule,
    MajorHandlingModule,
    DocumentManagementModule
  ]
})
export class DocAssignModule { }
