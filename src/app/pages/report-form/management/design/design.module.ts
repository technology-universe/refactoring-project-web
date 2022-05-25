import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DesignRoutingModule } from './design-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DesignComponent } from './design.component';
import { ViewComponent } from './view/view.component';
import { CreateInputComponent } from './create/create-input/create-input.component';
import { CreateComponent } from './create/create.component';
import { AutoDesignFormComponent } from './create/auto-form/auto-design-form.component';
import { AutoControlComponent } from './create/auto-control/auto-control.component';
import { NgxTagsInputModule } from 'ngx-tags-input';

@NgModule({
  declarations: [
    DesignComponent,
    ViewComponent,
    CreateComponent,
    CreateInputComponent,
    AutoDesignFormComponent,
    AutoControlComponent,    
  ],
  imports: [
    CommonModule,
    DesignRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    NgxTagsInputModule
  ]
})
export class DesignModule { }
