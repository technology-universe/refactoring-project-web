import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CleanerProdRoutingModule } from './cleaner-prod-routing.module';
import { ExtendedModule } from '../../extended.module';

import { CleanerProdComponent } from './cleaner-prod.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { FormComponent } from './create/form/form.component'

@NgModule({
  declarations: [
    CleanerProdComponent, 
    DetailComponent, 
    CreateComponent,
    FormComponent
  ],
  imports: [
    CommonModule,
    CleanerProdRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule
  ]
})
export class CleanerProdModule { }
