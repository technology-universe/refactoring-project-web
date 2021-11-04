import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { EnterpriseComponent } from './enterprise.component';
import { DetailComponent } from './detail/detail.component';
import { EnterpriseRoutingModule } from './enterprise-routing.module';


@NgModule({
  declarations: [EnterpriseComponent, DetailComponent],
  imports: [
    CommonModule,
    EnterpriseRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class EnterpriseModule { }
