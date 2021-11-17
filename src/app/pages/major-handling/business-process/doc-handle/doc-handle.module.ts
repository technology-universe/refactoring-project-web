import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DocHandleRoutingModule } from './doc-handle-routing.module';
import { DocHandleComponent } from './doc-handle.component';
import { MajorHandlingModule } from '../../major-handling.module';

@NgModule({
  declarations: [DocHandleComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DocHandleRoutingModule,
    MajorHandlingModule
  ]
})
export class DocHandleModule { }
