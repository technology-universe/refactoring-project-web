import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { EntManagementRoutingModule } from './ent-management-routing.module';
import { EntManagementComponent } from './ent-management.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { ApprovalModalComponent } from './approval-modal/approval-modal.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    EntManagementComponent,
    DetailComponent,
    CreateComponent,
    ApprovalModalComponent,
  ],
  imports: [
    CommonModule,
    EntManagementRoutingModule,
    SharedModule,
    ReusedModule,
    DropdownModule,
  ],
})
export class EntManagementModule {}
