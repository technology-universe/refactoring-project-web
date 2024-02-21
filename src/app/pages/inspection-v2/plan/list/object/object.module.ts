import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ObjectRoutingModule } from './object-routing.module';
import { ObjectComponent } from './object.component';
import { ObjectDetailComponent } from './detail/detail.component';
import { ObjectCreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ReusedModule } from '@app/reused/reused.module';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { SharedModule } from '@app/shared/shared.module';

@NgModule({
  declarations: [ObjectComponent, ObjectDetailComponent, ObjectCreateComponent],
  imports: [
    CommonModule,
    ObjectRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    NgxDocViewerModule,
  ],
})
export class ObjectModule {}
