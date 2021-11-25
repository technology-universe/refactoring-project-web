import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocumentManagementRoutingModule } from './document-management-routing.module';
import { DocumentManagementComponent } from './document-management.component';
import { DetailComponent } from './detail/detail.component';
import { UpdateComponent } from './update/update.component';
import { InfoGeneralComponent } from './detail/tabs/info-general/info-general.component';
import { InfoSubmittedComponent } from './detail/tabs/info-submitted/info-submitted.component';
import { FileAttachComponent } from './detail/tabs/file-attach/file-attach.component';
import { MajorHandlingModule } from '../major-handling.module';
import { DetailDocumentComponent } from './detail-document/detail-document.component';

@NgModule({
  declarations: [
    DocumentManagementComponent, 
    DetailComponent, 
    UpdateComponent, 
    InfoGeneralComponent,
    InfoSubmittedComponent,
    FileAttachComponent,
    DetailDocumentComponent
  ],
  imports: [
    CommonModule,
    DocumentManagementRoutingModule,
    SharedModule,
    ReusedModule,
    MajorHandlingModule
  ],
  exports: [
    InfoGeneralComponent,
    InfoSubmittedComponent,
    FileAttachComponent,
    DetailComponent, 

  ]
})
export class DocumentManagementModule { }
