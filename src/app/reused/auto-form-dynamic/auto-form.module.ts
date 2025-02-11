import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { DynamicAutoFormComponent } from "./auto-form.component";
import { SelectboxMultiChoiceComponent } from "./selectbox-multi-choice/selectbox-multi-choice.component";
import { SelectboxSingleChoiceComponent } from "./selectbox-single-choice/selectbox-single-choice.component";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { ViewDetailComponent } from "./view-detail/view-detail.component";
import { SelectboxSingleChoiceSearchComponent } from './selectbox-w-search/selectbox-w-search.component';
import { MapComponent } from './map/map.component';

@NgModule({
  declarations: [
    DynamicAutoFormComponent,
    SelectboxMultiChoiceComponent,
    SelectboxSingleChoiceComponent,
    SelectboxSingleChoiceSearchComponent,
    ViewDetailComponent,
    MapComponent,
  ],
  imports: [CommonModule, ReusedModule, SharedModule],
  exports: [
    DynamicAutoFormComponent,
    SelectboxMultiChoiceComponent,
    SelectboxSingleChoiceComponent,
    SelectboxSingleChoiceSearchComponent,
    ViewDetailComponent,
  ],
})
export class AutoFormDynamicModule {}
