import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { MapSharedModule } from '../../shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { LinkTableMngRoutingModule } from './link-table-mng-routing.module';
import { LinkTableMngDynamicComponent } from './link-table-mng.component';
import { CreateComponent } from './create/create.component';
import { DetailModalComponent } from './tools/detail-modal/detail-modal.component';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';

@NgModule({
  declarations: [
    LinkTableMngDynamicComponent,
    CreateComponent,
    DetailModalComponent,
  ],
  imports: [
    CommonModule,
    LinkTableMngRoutingModule,
    SharedModule,
    ReusedModule,
    MapSharedModule,
    AutoFormDynamicModule,
  ],
  exports: [LinkTableMngDynamicComponent],
})
export class LinkTableMngDynamicModule {}
