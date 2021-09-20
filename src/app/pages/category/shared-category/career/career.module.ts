import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CreateComponent } from './create/create.component';
import { CareerRoutingModule } from './career-routing.module';
import { MainComponent } from './main/main.component';

@NgModule({
  declarations: [CreateComponent, MainComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    CareerRoutingModule
  ]
})
export class CareerModule { }
