import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocumentManagementRoutingModule } from './document-management-routing.module';
import { DocumentManagementComponent } from './document-management.component';
import { DetailComponent } from './detail/detail.component';
import { UpdateComponent } from './update/update.component';
import { StatusDocumentComponent } from './reused/status-document/status-document.component';
import { SearchBoxDocumentComponent } from './reused/search-box/search-box.component';
import { InfoGeneralComponent } from './detail/tabs/info-general/info-general.component';
import { InfoSubmittedComponent } from './detail/tabs/info-submitted/info-submitted.component';
import { FileAttachComponent } from './detail/tabs/file-attach/file-attach.component';
import { GraphDocComponent } from './reused/graph-doc/graph-doc.component';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { MajorHandlingModule } from '../major-handling.module';

@NgModule({
  declarations: [
    DocumentManagementComponent, 
    DetailComponent, 
    UpdateComponent, 
    StatusDocumentComponent,
    SearchBoxDocumentComponent,
    InfoGeneralComponent,
    InfoSubmittedComponent,
    FileAttachComponent,
    GraphDocComponent
  ],
  imports: [
    CommonModule,
    DocumentManagementRoutingModule,
    SharedModule,
    ReusedModule,
    NgxChartsModule,
    NgxGraphModule,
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
