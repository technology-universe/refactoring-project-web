import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StaticFormRoutingModule } from './static-form-routing.module';
import { StaticFormComponent } from './static-form.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';

@NgModule({
  declarations: [StaticFormComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    StaticFormRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    AutoFormDynamicModule,
  ],
})
export class StaticFormModule {}
