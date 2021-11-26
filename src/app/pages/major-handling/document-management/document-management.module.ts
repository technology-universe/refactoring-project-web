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
import { ModuleGraphComponent } from './detail-document/module/module-graph/module-graph.component';
import { FactualAppraisalComponent } from './detail-document/tabs/factual-appraisal/factual-appraisal.component';
import { ResultAppraisalComponent } from './detail-document/tabs/result-appraisal/result-appraisal.component';
import { FileAppraisalComponent } from './detail-document/tabs/file-appraisal/file-appraisal.component';

@NgModule({
  declarations: [
    DocumentManagementComponent, 
    DetailComponent, 
    UpdateComponent, 
    InfoGeneralComponent,
    InfoSubmittedComponent,
    DetailDocumentComponent,
    ModuleGraphComponent,
    ResultAppraisalComponent,
    FactualAppraisalComponent,
    FileAppraisalComponent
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
