import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DesignRoutingModule } from './design-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DesignComponent } from './design.component';
import { ViewComponent } from './view/view.component';
import { CreateInputComponent } from './create-input/create-input.component';
import { CreateComponent } from './create/create.component';
import { AutoDesignFormComponent } from './auto-form/auto-design-form.component';

@NgModule({
  declarations: [
    DesignComponent,
    ViewComponent,
    CreateComponent,
    CreateInputComponent,
    AutoDesignFormComponent
  ],
  imports: [
    CommonModule,
    DesignRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class DesignModule { }
