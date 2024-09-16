import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ViolatorAdministrativeManagementRoutingModule } from './violator-administrative-management-routing.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { ViolatorAdministrativeManagementComponent } from '@app/pages/violation-management/violator-administrative-management/violator-administrative-management.component';


@NgModule({
  declarations: [CreateComponent, DetailComponent, ViolatorAdministrativeManagementComponent],
  imports: [
    CommonModule,
    ViolatorAdministrativeManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ]
})
export class ViolatorAdministrativeManagementModule { }
