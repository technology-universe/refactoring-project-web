import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CreateComponent } from './create/create.component';
import { DynamicFormRoutingModule } from './dynamic-form-routing.module';
import { MainComponent } from './main/main.component';
import { DetailComponent } from './detail/detail.component';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';
import { CategoryReusedModule } from '../../reused/category-reused.module';

@NgModule({
  declarations: [CreateComponent, DetailComponent, MainComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DynamicFormRoutingModule,
    AutoFormDynamicModule,
    CategoryReusedModule,
  ],
})
export class DynamicFormModule {}
