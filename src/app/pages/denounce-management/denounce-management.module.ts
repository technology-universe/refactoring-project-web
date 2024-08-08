import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DenounceManagementRoutingModule } from './denounce-management-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { TableBusinessProcessComponent } from './reused/table-business-process/table-business-process.component';
import { DenounceModalAssignComponent } from './reused/modal-assign/modal-assign.component';
import { DenounceModalAssignByTypeComponent } from './reused/modal-assign-by-type/modal-assign-by-type.component';
import { DenounceSelectboxWSearchForDocComponent } from './reused/selectbox-w-search/selectbox-w-search.component';
import { DenounceModalAssignCompleteComponent } from './reused/modal-assign-complete/modal-assign-complete.component';
import { ModalDetailComponent } from './reused/modal-detail/modal-detail.component';

@NgModule({
  declarations: [
    TableBusinessProcessComponent,
    ModalDetailComponent,
    DenounceModalAssignComponent,
    DenounceModalAssignCompleteComponent,
    DenounceModalAssignByTypeComponent,
    DenounceSelectboxWSearchForDocComponent,
  ],
  imports: [
    CommonModule,
    DenounceManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
  exports: [
    TableBusinessProcessComponent,
    ModalDetailComponent,
    DenounceModalAssignComponent,
    DenounceModalAssignCompleteComponent,
    DenounceModalAssignByTypeComponent,
    DenounceSelectboxWSearchForDocComponent,
  ],
})
export class DenounceManagementModule {}
