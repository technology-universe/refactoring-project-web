import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CleanerProdRoutingModule } from './cleaner-prod-routing.module';

import { CleanerProdComponent } from './cleaner-prod.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { FormComponent } from './create/form/form.component'
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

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
    AutoFormModule
  ]
})
export class CleanerProdModule { }
