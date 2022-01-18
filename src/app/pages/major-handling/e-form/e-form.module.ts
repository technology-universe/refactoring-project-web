import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { EFormRoutingModule } from './e-form-routing.module';
import { EFormComponent } from './e-form.component';
import { CreateComponent } from './create/create.component';
import { DesignComponent } from './design/design.component';


@NgModule({
  declarations: [EFormComponent, CreateComponent, DesignComponent],
  imports: [
    CommonModule,
    EFormRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class EFormModule { }
