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
import { ModalGraphComponent } from './detail-document/modal/modal-graph/modal-graph.component';
import { ResultAppraisalComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/result-appraisal.component';
import { FileAppraisalComponent } from './detail-document/tabs/tab-handle/tabs-child/file-appraisal/file-appraisal.component';
import { TabHandleComponent } from './detail-document/tabs/tab-handle/tab-handle.component';
import { CriteriaChildComponent } from './detail-document/modal/criteria-child/criteria-child.component';
import { AppraisalComponent } from './detail-document/modal/appraisal/appraisal.component';
import { SelecboxMultiChoiceDocComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/selecbox-multi-choice/selecbox-multi-choice.component';
import { SelecboxSingleChoiceDocComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/selecbox-single-choice/selecbox-single-choice.component';
import { MapAppraisalComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/map/map.component';
import { MapModalForDocComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/link-table-mng/map-modal/map-modal.component';
import { LinkTableMngForDocComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/link-table-mng/link-table-mng.component';
import { SelectionOnMapForDocComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/link-table-mng/create/selection-on-map/selection-on-map.component';
import { CreateForDocComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/link-table-mng/create/create.component';
import { ModalLicenseComponent } from './detail-document/modal/modal-license/modal-license.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { DangerChemiscalMngForDocComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/link-table-mng/childs/danger-chemiscal-mng/danger-chemiscal-mng.component';
import { CreateDcForDocComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/link-table-mng/childs/danger-chemiscal-mng/create-dc/create-dc.component';
import { EFormResponseComponent } from './detail-document/tabs/tab-handle/tabs-child/result-appraisal/e-form-response/e-form-response.component';
import { TabDocumentInforComponent } from './detail-document/tabs/tab-document-infor/tab-document-infor.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { PromotionManagementModule } from '@app/pages/promotion-management/promotion-management.module';
import { MoreInfoComponent } from './detail-document/tabs/more-info/more-info.component';
import { InfoLegalComponent } from '@app/pages/promotion-management/document-management/detail-document/tabs/info-legal/info-legal.component';

@NgModule({
  declarations: [
    DocumentManagementComponent,
    UpdateComponent,
    InfoGeneralComponent,
    InfoSubmittedComponent,
    InfoLegalComponent,
    DetailDocumentComponent,
    ModalGraphComponent,
    ResultAppraisalComponent,
    FileAppraisalComponent,
    TabHandleComponent,
    CriteriaChildComponent,
    AppraisalComponent,
    SelecboxMultiChoiceDocComponent,
    SelecboxSingleChoiceDocComponent,
    MapAppraisalComponent,
    MapModalForDocComponent,
    LinkTableMngForDocComponent,
    CreateForDocComponent,
    SelectionOnMapForDocComponent,
    ModalLicenseComponent,
    DangerChemiscalMngForDocComponent,
    CreateDcForDocComponent,
    EFormResponseComponent,
    TabDocumentInforComponent,
    MoreInfoComponent
  ],
  imports: [
    CommonModule,
    DocumentManagementRoutingModule,
    PromotionManagementModule,
    SharedModule,
    ReusedModule,
    NgxDocViewerModule,
    AutoFormModule,
  ],
  exports: [
    InfoGeneralComponent,
    InfoSubmittedComponent,
    InfoLegalComponent,
    DetailDocumentComponent,
    ResultAppraisalComponent,
    FileAppraisalComponent,
    SelecboxMultiChoiceDocComponent,
    SelecboxSingleChoiceDocComponent,
    MapAppraisalComponent,
    MoreInfoComponent
  ]
})
export class DocumentManagementModule { }
