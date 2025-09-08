import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocumentManagementRoutingModule } from './document-approved-routing.module';
import { DocumentApprovedComponent } from './document-approved.component';
import { UpdateComponent } from './update/update.component';
import { InfoGeneralComponent } from './detail-document/tabs/info-general/info-general.component';
import { InfoSubmittedComponent } from './detail-document/tabs/info-submitted/info-submitted.component';
import { MajorHandlingModule } from '../major-handling.module';
import { DetailDocumentComponent } from './detail-document/detail-document.component';
import { ModalGraphComponent } from './detail-document/modal/modal-graph/modal-graph.component';
import { CriteriaChildComponent } from './detail-document/modal/criteria-child/criteria-child.component';
import { ModalLicenseComponent } from './detail-document/modal/modal-license/modal-license.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { ModalPaymentComponent } from './modal-payment/modal-payment.component';

@NgModule({
  declarations: [
    ModalPaymentComponent,
    DocumentApprovedComponent,
    UpdateComponent,
    InfoGeneralComponent,
    InfoSubmittedComponent,
    DetailDocumentComponent,
    ModalGraphComponent,
    CriteriaChildComponent,
    ModalLicenseComponent,
  ],
  imports: [
    CommonModule,
    DocumentManagementRoutingModule,
    SharedModule,
    ReusedModule,
    MajorHandlingModule,
    NgxDocViewerModule,
  ],
  exports: [
    InfoGeneralComponent,
    InfoSubmittedComponent,
    DetailDocumentComponent,
  ],
})
export class DocumentApprovedModule {}
