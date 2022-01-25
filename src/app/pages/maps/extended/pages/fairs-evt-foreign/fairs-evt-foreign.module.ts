import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { FairsEvtForeignRoutingModule } from './fairs-evt-foreign-routing.module';
import { FairsEvtForeignComponent } from './fairs-evt-foreign.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [FairsEvtForeignComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    FairsEvtForeignRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class FairsEvtForeignModule { }
