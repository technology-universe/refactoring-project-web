import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocumentManagementRoutingModule } from './document-management-routing.module';
import { DocumentManagementComponent } from './document-management.component';
import { UpdateComponent } from './update/update.component';
import { InfoGeneralComponent } from './detail-document/tabs/info-general/info-general.component';
import { InfoSubmittedComponent } from './detail-document/tabs/info-submitted/info-submitted.component';
import { DetailDocumentComponent } from './detail-document/detail-document.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { MajorHandlingModule } from '@app/pages/major-handling/major-handling.module';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [
    DocumentManagementComponent,
    UpdateComponent,
    InfoGeneralComponent,
    InfoSubmittedComponent,
    DetailDocumentComponent,
  ],
  imports: [
    CommonModule,
    DocumentManagementRoutingModule,
    SharedModule,
    ReusedModule,
    NgxDocViewerModule,
    AutoFormModule,
    MajorHandlingModule,
    ComplaintManagementModule,
  ],
  exports: [
    InfoGeneralComponent,
    InfoSubmittedComponent,
    DetailDocumentComponent,
  ],
})
export class DocumentManagementModule {}
