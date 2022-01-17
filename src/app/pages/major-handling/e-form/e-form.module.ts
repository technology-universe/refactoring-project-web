import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { EFormRoutingModule } from './e-form-routing.module';
import { EFormComponent } from './e-form.component';


@NgModule({
  declarations: [EFormComponent],
  imports: [
    CommonModule,
    EFormRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class EFormModule { }
