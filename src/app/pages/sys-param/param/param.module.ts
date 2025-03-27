import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ExtendedModule } from '@app/pages/industrial-promotion/extended.module';
import { SharedDataService } from '@app/pages/industrial-promotion/shared/services/shared-data.service';
import { ParamComponent } from './param.component';
import { ParamRoutingModule } from './param-routing.module';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    ParamComponent,
    DetailComponent,
    CreateComponent,
  ],
  imports: [
    CommonModule,
    ParamRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ExtendedModule,
    DropdownModule
  ],
  providers: [SharedDataService],
})
export class ParamModule {}
