import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { LegalDocRoutingModule } from './legal-document-routing.module';
import { DetailComponent } from './detail/detail.component';
import { AssignAdmstrProcedComponent } from './assign-admstr-proced/assign-admstr-proced.component';
import { ViewFileComponent } from './view-file/view-file.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { SearchBoxComponent } from './search-box/search-box.component';
import { SelectboxMultiChoiceComponent } from './selectbox-multi-choice/selectbox-multi-choice.component';

@NgModule({
  declarations: [MainComponent, CreateComponent, DetailComponent, AssignAdmstrProcedComponent, ViewFileComponent, SearchBoxComponent, SelectboxMultiChoiceComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    LegalDocRoutingModule,
    NgxDocViewerModule,
  ]
})
export class LegalDocModule { }
