import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SupportedForeignRoutingModule } from './supported-foreign-routing.module';
import { SupportedForeignComponent } from './supported-foreign.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { CreateLinkDataComponent } from './detail/create-link-data/create-link-data.component';
import { ExtendedModule } from '../../extended.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [SupportedForeignComponent, DetailComponent, CreateComponent, CreateLinkDataComponent],
  imports: [
    CommonModule,
    SupportedForeignRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule,
    AutoFormModule
  ]
})
export class SupportedForeignModule { }
