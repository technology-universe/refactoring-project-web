import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ViolationManagementRoutingModule } from './violation-management-routing.module';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { ModalDetailComponent } from './reused/modal-detail/modal-detail.component';
import { TableBusinessProcessComponent } from './reused/table-business-process/table-business-process.component';
import { ModalAssignFinishComponent } from './reused/modal-assign-finish/modal-assign-finish.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ViolationLetterModalAssignComponent } from '@app/pages/violation-management/reused/modal-assign/modal-assign.component';
import { ViolationLetterManagementComponentSelectboxWSearchForDocComponent } from '@app/pages/violation-management/reused/selectbox-w-search/selectbox-w-search.component';
import { ViolationLetterModalAssignCompleteComponent } from '@app/pages/violation-management/reused/modal-assign-complete/modal-assign-complete.component';
@NgModule({
  declarations: [
    ModalDetailComponent,
    ViolationLetterModalAssignComponent,
    ViolationLetterManagementComponentSelectboxWSearchForDocComponent,
    TableBusinessProcessComponent,
    ViolationLetterModalAssignCompleteComponent,
    ModalAssignFinishComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    NgxChartsModule,
    NgxGraphModule,
    ViolationManagementRoutingModule,
    AutoFormModule
  ],
  exports: [
    ModalDetailComponent,
    ViolationLetterModalAssignComponent,
    ViolationLetterManagementComponentSelectboxWSearchForDocComponent,
    TableBusinessProcessComponent,
    ViolationLetterModalAssignCompleteComponent,
    ModalAssignFinishComponent,
  ]
})
export class ViolationManagementModule { }
