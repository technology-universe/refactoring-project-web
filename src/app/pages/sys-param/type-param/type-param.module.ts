import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ExtendedModule } from '@app/pages/industrial-promotion/extended.module';
import { SharedDataService } from '@app/pages/industrial-promotion/shared/services/shared-data.service';
import { TypeParamComponent } from './type-param.component';
import { TypeParamRoutingModule } from './type-param-routing.module';

@NgModule({
  declarations: [
    TypeParamComponent,
    DetailComponent,
    CreateComponent,
  ],
  imports: [
    CommonModule,
    TypeParamRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ExtendedModule,
  ],
  providers: [SharedDataService],
})
export class TypeParamModule {}
