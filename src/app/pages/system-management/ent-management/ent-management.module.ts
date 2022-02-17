import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { EntManagementRoutingModule } from './ent-management-routing.module';
import { EntManagementComponent } from './ent-management.component';
import { DetailComponent } from './detail/detail.component';


@NgModule({
  declarations: [EntManagementComponent, DetailComponent],
  imports: [
    CommonModule,
    EntManagementRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class EntManagementModule { }
