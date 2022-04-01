import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
  ], 
  exports: []
})
export class MapSharedModule { }
