import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SupportedDomesticRoutingModule } from './supported-domestic-routing.module';
import { SupportedDomesticComponent } from './supported-domestic.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { CreateLinkDataComponent } from './detail/create-link-data/create-link-data.component';
import { ExtendedModule } from '../../extended.module';

@NgModule({
  declarations: [SupportedDomesticComponent, DetailComponent, CreateComponent, CreateLinkDataComponent],
  imports: [
    CommonModule,
    SupportedDomesticRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule
  ]
})
export class SupportedDomesticModule { }
