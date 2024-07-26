import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompositeRoutingModule } from './composite-routing.module';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CompositeComponent } from '@app/pages/receiving-citizens/composite/composite.component';


@NgModule({
  declarations: [CreateComponent,CompositeComponent],
  imports: [
    CommonModule,
    CompositeRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class CompositeModule { }
