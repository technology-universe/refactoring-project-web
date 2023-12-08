import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DynamicFormRoutingModule } from './dynamic-form-routing.module';
import { HideComponent } from './hide/hide.component';
import { CreateComponent } from './create/create.component';
import { MainComponent } from './main/main.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TableModule } from 'primeng/table';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';
import { DetailComponent } from './detail/detail.component';
import { TreeTableModule } from 'primeng/treetable';
import { CategoryReusedModule } from '../../reused/category-reused.module';

@NgModule({
  declarations: [
    DetailComponent,
    HideComponent,
    CreateComponent,
    MainComponent,
  ],
  imports: [
    CommonModule,
    DynamicFormRoutingModule,
    SharedModule,
    ReusedModule,
    TableModule,
    TreeTableModule,
    AutoFormDynamicModule,
    CategoryReusedModule,
  ],
})
export class DynamicFormModule {}
