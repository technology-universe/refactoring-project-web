import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocumentManagementRoutingModule } from './document-management-routing.module';
import { DocumentManagementComponent } from './document-management.component';
import { DetailComponent } from './detail/detail.component';
import { UpdateComponent } from './update/update.component';
import { InfoGeneralComponent } from './detail-document/tabs/info-general/info-general.component';
import { InfoSubmittedComponent } from './detail-document/tabs/info-submitted/info-submitted.component';
import { MajorHandlingModule } from '../major-handling.module';
import { DetailDocumentComponent } from './detail-document/detail-document.component';
import { ModalGraphComponent } from './detail-document/modal/modal-graph/modal-graph.component';
import { FactualAppraisalComponent } from './detail-document/tabs/tab-handle/tabs-child/factual-appraisal/factual-appraisal.component';
import { ResultAppraisalComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/result-appraisal.component';
import { FileAppraisalComponent } from './detail-document/tabs/tab-handle/tabs-child/file-appraisal/file-appraisal.component';
import { TabHandleComponent } from './detail-document/tabs/tab-handle/tab-handle.component';
import { TabApprovalDepartmentLeaderComponent } from './detail-document/tabs/tab-approval-department-leader/tab-approval-department-leader.component';
import { TabApprovalDirectorsComponent } from './detail-document/tabs/tab-approval-directors/tab-approval-directors.component';
import { CriteriaChildComponent } from './detail-document/modal/criteria-child/criteria-child.component';

@NgModule({
  declarations: [
    DocumentManagementComponent, 
    DetailComponent, 
    UpdateComponent, 
    InfoGeneralComponent,
    InfoSubmittedComponent,
    DetailDocumentComponent,
    ModalGraphComponent,
    ResultAppraisalComponent,
    FactualAppraisalComponent,
    FileAppraisalComponent,
    TabHandleComponent,
    TabApprovalDepartmentLeaderComponent,
    TabApprovalDirectorsComponent,
    CriteriaChildComponent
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
    DetailDocumentComponent,
    ResultAppraisalComponent,
    FactualAppraisalComponent,
    FileAppraisalComponent
  ]
})
export class DocumentManagementModule { }
