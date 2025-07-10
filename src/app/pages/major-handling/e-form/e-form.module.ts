import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { EFormRoutingModule } from './e-form-routing.module';
import { EFormComponent } from './e-form.component';
import { CreateComponent } from './create/create.component';
import { DesignComponent } from './design/design.component';
import { AutoFormModule } from '@reused/auto-form/auto-form.module';
import { CreateInputComponent } from './design/create-input/create-input.component';
import { ViewComponent } from './design/view/view.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    EFormComponent,
    CreateComponent,
    DesignComponent,
    CreateInputComponent,
    ViewComponent,
  ],
  imports: [
    CommonModule,
    EFormRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
  ],
})
export class EFormModule {}
