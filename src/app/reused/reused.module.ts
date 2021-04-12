import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {SharedModule} from '../shared/shared.module';

import { ConfirmModalComponent } from './confirm-modal/confirm-modal.component';
import { SelectboxComponent } from './selectbox/selectbox.component';
import { NotifyModalComponent } from './notify-modal/notify-modal.component';
import { SearchboxComponent } from './searchbox/searchbox.component';
import { CollapseListComponent } from './collapse-list/collapse-list.component';
import { ConfirmInputModalComponent } from './confirm-input-modal/confirm-input-modal.component';

@NgModule({
  declarations: [
    ConfirmModalComponent, 
    SelectboxComponent, 
    NotifyModalComponent, 
    SearchboxComponent, 
    CollapseListComponent, 
    ConfirmInputModalComponent
  ],
  imports: [
    CommonModule,
    SharedModule
  ],
  exports: [
    ConfirmModalComponent,
    SelectboxComponent,
    NotifyModalComponent,
    SearchboxComponent,
    CollapseListComponent,
    ConfirmInputModalComponent
  ]
})
export class ReusedModule { }
