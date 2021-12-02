import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { PromulgateAgencyRoutingModule } from './promulgate-agency-routing.module';
import { CreateComponent } from './create/create.component';
import { MainComponent } from './main/main.component';


@NgModule({
  declarations: [CreateComponent, MainComponent],
  imports: [
    CommonModule,
    PromulgateAgencyRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class PromulgateAgencyModule { }
