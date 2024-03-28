import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ListRoutingModule } from './list-routing.module';
import { ListComponent } from './list.component';
import { ListCreateComponent } from './create/create.component';
import { ListDetailComponent } from './detail/detail.component';
import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { NgxDocViewerModule } from 'ngx-doc-viewer';

@NgModule({
  declarations: [ListComponent, ListCreateComponent, ListDetailComponent],
  imports: [
    CommonModule,
    ListRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    NgxDocViewerModule,
  ],
})
export class ListModule {}
