import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoFormComponent } from './auto-form.component';
import { SelectboxMultiChoiceComponent } from './selectbox-multi-choice/selectbox-multi-choice.component';
import { SelectboxSingleChoiceComponent } from './selectbox-single-choice/selectbox-single-choice.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ViewDetailComponent } from './view-detail/view-detail.component';
import { SelectboxSingleChoiceSearchComponent } from './selectbox-w-search/selectbox-w-search.component';
import { MultiSelectModule } from 'primeng/multiselect';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    AutoFormComponent,
    SelectboxMultiChoiceComponent,
    SelectboxSingleChoiceComponent,
    SelectboxSingleChoiceSearchComponent,
    ViewDetailComponent,
  ],
  imports: [
    CommonModule,
    ReusedModule,
    SharedModule,
    MultiSelectModule,
    DropdownModule,
  ],
  exports: [
    AutoFormComponent,
    SelectboxMultiChoiceComponent,
    SelectboxSingleChoiceComponent,
    SelectboxSingleChoiceSearchComponent,
    ViewDetailComponent,
  ],
})
export class AutoFormModule {}
