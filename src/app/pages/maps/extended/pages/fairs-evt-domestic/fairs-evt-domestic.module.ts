import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { FairsEvtDomesticRoutingModule } from './fairs-evt-domestic-routing.module';
import { FairsEvtDomesticComponent } from './fairs-evt-domestic.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { ExtendedModule } from '../../extended.module';

@NgModule({
  declarations: [FairsEvtDomesticComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    FairsEvtDomesticRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule
  ]
})
export class FairsEvtDomesticModule { }
