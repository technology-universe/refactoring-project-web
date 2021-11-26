import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocReturnRoutingModule } from './doc-return-routing.module';
import { DocReturnComponent } from './doc-return.component';
import { MajorHandlingModule } from '../../major-handling.module';

@NgModule({
  declarations: [DocReturnComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DocReturnRoutingModule,
    MajorHandlingModule
  ]
})
export class DocReturnModule { }
