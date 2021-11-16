import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CriteriaManagementRoutingModule } from './criteria-management-routing.module';
import { CriteriaManagementComponent } from './criteria-management.component';
import { CriteriaConfigComponent } from './criteria-config/criteria-config.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [CriteriaManagementComponent, CriteriaConfigComponent, CreateComponent],
  imports: [
    CommonModule,
    CriteriaManagementRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class CriteriaManagementModule { }
