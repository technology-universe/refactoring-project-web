import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ResolvingDecisionManagementRoutingModule } from './resolving-decision-management-routing.module';
import { ResolvingDecisionManagementComponent } from './resolving-decision-management.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [ResolvingDecisionManagementComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ResolvingDecisionManagementRoutingModule,
    ComplaintManagementModule,
  ],
})
export class ResolvingDecisionManagementModule {}
