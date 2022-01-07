import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedModule } from '../../extended.module';
import { EnterpriseDpiRoutingModule } from './enterprise-dpi-routing.module';
import { EnterpriseDpiComponent } from './enterprise-dpi.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { FilterModalComponent } from './filter-modal/filter-modal.component';
import { SearchableSelectboxComponent } from './filter-modal/searchable-selectbox/searchable-selectbox.component';


@NgModule({
  declarations: [EnterpriseDpiComponent, CreateComponent, DetailComponent, FilterModalComponent, SearchableSelectboxComponent],
  imports: [
    CommonModule,
    EnterpriseDpiRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule
  ]
})
export class EnterpriseDpiModule { }
