import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TableModule} from 'primeng/table';
import { CategoryRoutingModule } from './category-routing.module';
import { CategoryComponent } from './category.component';
import { SharedCategoryComponent } from './shared-category/shared-category.component';
import { IatCategoryComponent } from './iat-category/iat-category.component';
import { TranslateModule} from '@ngx-translate/core';
import { EthnicComponent } from './shared-category/ethnic/ethnic.component';
import { ReligionComponent } from './shared-category/religion/religion.component';
import { GenderComponent } from './shared-category/gender/gender.component';
import { NationalityComponent } from './shared-category/nationality/nationality.component';
import { StateAgencyComponent } from './shared-category/state-agency/state-agency.component';
import { DocumentTypeComponent } from './shared-category/document-type/document-type.component';
import { LegalDocumentTypeComponent } from './shared-category/document-type/legal-document-type/legal-document-type.component'
import { AdministrativeDocumentTypeComponent } from './shared-category/document-type/administrative-document-type/administrative-document-type.component';
import { ProcessTimeComponent } from './shared-category/process-time/process-time.component';
import { AttachedFileTypeComponent } from './shared-category/attached-file-type/attached-file-type.component';
import { FileStatusComponent } from './shared-category/file-status/file-status.component';
import { CategoryReusedModule } from './reused/category-reused.module';
import { RouterModule } from '@angular/router';
import { CollapseListComponent } from '@app/reused/collapse-list/collapse-list.component';

@NgModule({
  declarations: [
    CategoryComponent, 
    SharedCategoryComponent, 
    IatCategoryComponent, 
    EthnicComponent, 
    ReligionComponent, 
    GenderComponent, 
    NationalityComponent, 
    StateAgencyComponent, 
    DocumentTypeComponent, 
    LegalDocumentTypeComponent, 
    AdministrativeDocumentTypeComponent, 
    ProcessTimeComponent, 
    AttachedFileTypeComponent, 
    FileStatusComponent,
    //CollapseListComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    CategoryRoutingModule,
    SharedModule,
    ReusedModule,
    TranslateModule.forChild(),
    TreeModule,
    TreeTableModule,
    TableModule,
    CategoryReusedModule
  ],
  //exports: [CollapseListComponent]
})
export class CategoryModule { }
