import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SampleRoutingModule } from './sample-routing.module';
import { SampleComponent } from './sample.component';


@NgModule({
  declarations: [SampleComponent],
  imports: [
    CommonModule,
    SampleRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class SampleModule { }
