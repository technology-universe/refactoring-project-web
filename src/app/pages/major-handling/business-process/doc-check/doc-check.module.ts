import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocCheckRoutingModule } from './doc-check-routing.module';
import { DocCheckComponent } from './doc-check.component';
import { MajorHandlingModule } from '../../major-handling.module';

@NgModule({
  declarations: [DocCheckComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DocCheckRoutingModule,
    MajorHandlingModule
  ]
})
export class DocCheckModule { }
