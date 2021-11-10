import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SupportedForeignRoutingModule } from './supported-foreign-routing.module';
import { SupportedForeignComponent } from './supported-foreign.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [SupportedForeignComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    SupportedForeignRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class SupportedForeignModule { }
