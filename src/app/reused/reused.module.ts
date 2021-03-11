import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {SharedModule} from '../shared/shared.module';

import { ConfirmModalComponent } from './confirm-modal/confirm-modal.component';
import { SelectboxComponent } from './selectbox/selectbox.component';
import { NotifyModalComponent } from './notify-modal/notify-modal.component';


@NgModule({
  declarations: [
    ConfirmModalComponent, 
    SelectboxComponent, 
    NotifyModalComponent
  ],
  imports: [
    CommonModule,
    SharedModule
  ],
  exports: [
    ConfirmModalComponent,
    SelectboxComponent,
    NotifyModalComponent
  ]
})
export class ReusedModule { }
