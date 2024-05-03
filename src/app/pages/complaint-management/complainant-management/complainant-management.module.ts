import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ComplainantManagementComponent } from './complainant-management.component';
import { ComplainantManagementRoutingModule } from './complainant-management-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [
    ComplainantManagementComponent,
    CreateComponent,
    DetailComponent,
  ],
  imports: [
    CommonModule,
    ComplainantManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class ComplainantManagementModule {}
