import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LetterManagementRoutingModule } from './letter-management-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ModalDetailComponent } from './reused/modal-detail/modal-detail.component';
import { LetterModalAssignComponent } from './reused/modal-assign/modal-assign.component';
import { LetterManagementComponentSelectboxWSearchForDocComponent } from '@app/pages/letter-management/reused/selectbox-w-search/selectbox-w-search.component';
import { TableBusinessProcessComponent } from './reused/table-business-process/table-business-process.component';
import { LetterModalAssignCompleteComponent } from '@app/pages/letter-management/reused/modal-assign-complete/modal-assign-complete.component';
import { ModalAssignFinishComponent } from './reused/modal-assign-finish/modal-assign-finish.component';
@NgModule({
  declarations: [
    ModalDetailComponent,
    LetterModalAssignComponent,
    LetterManagementComponentSelectboxWSearchForDocComponent,
    TableBusinessProcessComponent,
    LetterModalAssignCompleteComponent,
    ModalAssignFinishComponent,
  ],
  imports: [
    CommonModule,
    LetterManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
  exports: [
    ModalDetailComponent,
    LetterModalAssignComponent,
    LetterManagementComponentSelectboxWSearchForDocComponent,
    TableBusinessProcessComponent,
    LetterModalAssignCompleteComponent,
    ModalAssignFinishComponent
  ],
})
export class LetterManagementModule {}
