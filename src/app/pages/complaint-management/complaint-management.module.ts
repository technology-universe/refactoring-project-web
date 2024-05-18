import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ComplaintManagementRoutingModule } from './complaint-management-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { TableBusinessProcessComponent } from './reused/table-business-process/table-business-process.component';
import { ComplaintModalAssignComponent } from './reused/modal-assign/modal-assign.component';
import { ComplaintModalAssignByTypeComponent } from './reused/modal-assign-by-type/modal-assign-by-type.component';
import { ComplaintSelectboxWSearchForDocComponent } from './reused/selectbox-w-search/selectbox-w-search.component';
import { ComplaintModalAssignCompleteComponent } from './reused/modal-assign-complete/modal-assign-complete.component';
import { ModalDetailComponent } from './reused/modal-detail/modal-detail.component';

@NgModule({
  declarations: [
    TableBusinessProcessComponent,
    ModalDetailComponent,
    ComplaintModalAssignComponent,
    ComplaintModalAssignCompleteComponent,
    ComplaintModalAssignByTypeComponent,
    ComplaintSelectboxWSearchForDocComponent,
  ],
  imports: [
    CommonModule,
    ComplaintManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
  exports: [
    TableBusinessProcessComponent,
    ModalDetailComponent,
    ComplaintModalAssignComponent,
    ComplaintModalAssignCompleteComponent,
    ComplaintModalAssignByTypeComponent,
    ComplaintSelectboxWSearchForDocComponent,
  ],
})
export class ComplaintManagementModule {}
