import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DynamicFormRoutingModule } from './dynamic-form-routing.module';
import { DynamicFormComponent } from './dynamic-form.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [DynamicFormComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    DynamicFormRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class DynamicFormModule {}
