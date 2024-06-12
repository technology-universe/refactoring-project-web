import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { TargetRoutingModule } from './target-routing.module';
import { TargetComponent } from './target.component';
import { TargetCreateComponent } from './target-create/target-create.component';
import { CategoryCreateComponent } from './category-create/category-create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [
    TargetComponent,
    TargetCreateComponent,
    CategoryCreateComponent,
  ],
  imports: [
    CommonModule,
    TargetRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class TargetModule {}
