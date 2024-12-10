import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SampleContractManageRoutingModule } from './sample-contract-manage-routing.module';
import { SampleContractManageComponent } from './sample-contract-manage.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [SampleContractManageComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    SampleContractManageRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class SampleContractManageModule {}
