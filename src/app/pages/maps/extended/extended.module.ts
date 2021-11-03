import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedRoutingModule } from './extended-routing.module';
import { ExtendedComponent } from './extended.component';
import { SelectionExtendedComponent } from './selection-extended/selection-extended.component';

@NgModule({
  declarations: [ExtendedComponent, SelectionExtendedComponent],
  imports: [
    CommonModule,
    ExtendedRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ExtendedModule { }
