import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { MapSharedModule } from '../../shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { LinkTableMngRoutingModule } from './link-table-mng-routing.module';
import { LinkTableMngComponent } from './link-table-mng.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
@NgModule({
  declarations: [
    LinkTableMngComponent
  ],
  imports: [
    CommonModule,
    LinkTableMngRoutingModule,
    SharedModule,
    ReusedModule,
    MapSharedModule,
    AutoFormModule
  ],
  exports: [
    LinkTableMngComponent
  ]
})
export class LinkTableMngModule { }
