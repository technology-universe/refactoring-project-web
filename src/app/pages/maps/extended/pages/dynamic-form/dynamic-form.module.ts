import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DynamicFormRoutingModule } from './dynamic-form-routing.module';
import { DynamicFormComponent } from './dynamic-form.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';

@NgModule({
  declarations: [DynamicFormComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    DynamicFormRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormDynamicModule,
  ],
})
export class DynamicFormModule {}
