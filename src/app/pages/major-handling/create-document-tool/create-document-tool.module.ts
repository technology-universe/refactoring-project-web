import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { InfoGeneralComponent } from './tabs/info-general/info-general.component';
import { MajorHandlingModule } from '../major-handling.module';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateDocumentToolComponent } from './create-document-tool.component';
import { CreateDocumentToolRoutingModule } from './create-document-tool-route.module';
import { InfoPersonalComponent } from './tabs/info-personal/info-personal.component';
import { FileManagementComponent } from './file-management/file-management.component';
import { DocumentManagementComponent } from './document-management/document-management.component';
import { SharedFormDataDataService } from '../shared/services/shared-data.service';

@NgModule({
  declarations: [
    InfoGeneralComponent,
    InfoPersonalComponent,
    CreateDocumentToolComponent,
    FileManagementComponent,
    DocumentManagementComponent,
  ],
  imports: [
    CommonModule,
    CreateDocumentToolRoutingModule,
    SharedModule,
    ReusedModule,
    MajorHandlingModule,
    NgxDocViewerModule,
    AutoFormModule
  ],
  providers: [SharedFormDataDataService],
  exports: [
    InfoGeneralComponent,
  ]
})
export class CreateDocumentToolModule { }
