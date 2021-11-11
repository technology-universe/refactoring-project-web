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


@NgModule({
  declarations: [
    DocumentManagementComponent, 
    DetailComponent, 
    UpdateComponent, 
    StatusDocumentComponent,
    SearchBoxDocumentComponent
  ],
  imports: [
    CommonModule,
    DocumentManagementRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class DocumentManagementModule { }
