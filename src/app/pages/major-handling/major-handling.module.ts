import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MajorHandlingRoutingModule } from './major-handling-routing.module';
import { MajorHandlingComponent } from './major-handling.component';


@NgModule({
  declarations: [MajorHandlingComponent],
  imports: [
    CommonModule,
    MajorHandlingRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class MajorHandlingModule { }
