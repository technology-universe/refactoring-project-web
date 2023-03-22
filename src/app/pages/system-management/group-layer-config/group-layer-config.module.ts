import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GroupLayerConfigRoutingModule } from './group-layer-config-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { GroupLayerConfigComponent } from './group-layer-config.component';
import { SelectionLayerComponent } from './selection-layer/selection-layer.component';
import { LayerConfigComponent } from './layer-config/layer-config.component';
import { LayerStatusComponent } from './layer-config/layer-status/layer-status.component';
import { UpdateLayerModalComponent } from './layer-config/update-layer-modal/update-layer-modal.component';
import { NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { DetailComponent } from './layer-config/detail/detail.component';

@NgModule({
  declarations: [GroupLayerConfigComponent, SelectionLayerComponent, LayerConfigComponent, DetailComponent, LayerStatusComponent, UpdateLayerModalComponent],
  imports: [
    CommonModule,
    GroupLayerConfigRoutingModule,
    ReusedModule,
    SharedModule,
    NgbModule
  ]
})
export class GroupLayerConfigModule { }
