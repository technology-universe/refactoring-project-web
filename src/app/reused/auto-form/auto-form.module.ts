import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoFormComponent } from './auto-form.component';
import { SelectboxMultiChoiceComponent } from './selectbox-multi-choice/selectbox-multi-choice.component';
import { SelectboxSingleChoiceComponent } from './selectbox-single-choice/selectbox-single-choice.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';


@NgModule({
  declarations: [AutoFormComponent, SelectboxMultiChoiceComponent, SelectboxSingleChoiceComponent],
  imports: [
    CommonModule,
    ReusedModule, 
    SharedModule
  ],
  exports: [AutoFormComponent, SelectboxMultiChoiceComponent, SelectboxSingleChoiceComponent]
})
export class AutoFormModule { }
