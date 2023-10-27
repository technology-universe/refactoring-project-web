import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DynamicConfigRoutingModule } from './dynamic-config-routing.module';
import { DynamicConfigComponent } from './dynamic-config.component';
import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';

@NgModule({
  declarations: [DynamicConfigComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    DynamicConfigRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormDynamicModule,
    TableModule,
    TooltipModule,
    ButtonModule,
  ],
})
export class DynamicConfigModule {}
