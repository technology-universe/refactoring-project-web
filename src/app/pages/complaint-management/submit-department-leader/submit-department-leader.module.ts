import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SubmitDepartmentLeaderRoutingModule } from './submit-department-leader-routing.module';
import { SubmitDepartmentLeaderComponent } from './submit-department-leader.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [SubmitDepartmentLeaderComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    SubmitDepartmentLeaderRoutingModule,
    ComplaintManagementModule,
  ],
})
export class SubmitDepartmentLeaderModule {}
