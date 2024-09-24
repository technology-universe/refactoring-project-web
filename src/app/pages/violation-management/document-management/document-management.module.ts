import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DocumentManagementRoutingModule } from './document-management-routing.module';
import { DetailDocumentComponent } from './detail-document/detail-document.component';
import { InfoGeneralComponent } from './detail-document/tabs/info-general/info-general.component';
import { InfoSubmittedComponent } from './detail-document/tabs/info-submitted/info-submitted.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { MajorHandlingModule } from '@app/pages/major-handling/major-handling.module';
import { ViolationManagementModule } from '@app/pages/violation-management/violation-management.module';
import { InfoTypeComponent } from './detail-document/tabs/info-type/info-type.component';

@NgModule({
  declarations: [
    DetailDocumentComponent,
    InfoGeneralComponent,
    InfoSubmittedComponent,
    InfoTypeComponent,
  ],
  imports: [
    CommonModule,
    DocumentManagementRoutingModule,
    SharedModule,
    ReusedModule,
    NgxDocViewerModule,
    AutoFormModule,
    MajorHandlingModule,
    ViolationManagementModule,
  ],
  exports: [
    InfoGeneralComponent,
    InfoSubmittedComponent,
    DetailDocumentComponent,
  ],
})
export class DocumentManagementModule {}
