import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GroupLayerConfigRoutingModule } from './group-layer-config-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { GroupLayerConfigComponent } from './group-layer-config.component';
import { SelectionLayerComponent } from './selection-layer/selection-layer.component';
import { LayerConfigComponent } from './layer-config/layer-config.component';
import { CreateLayerModalComponent } from './layer-config/create-layer-modal/create-layer-modal.component';
import { CreateComponent } from './selection-layer/create/create.component';
import { DetailLayerModalComponent } from './layer-config/detail-layer-modal/detail-layer-modal.component';
import { LayerStatusComponent } from './layer-config/layer-status/layer-status.component';
import { UpdateLayerModalComponent } from './layer-config/update-layer-modal/update-layer-modal.component';


@NgModule({
  declarations: [GroupLayerConfigComponent, SelectionLayerComponent, LayerConfigComponent, CreateLayerModalComponent, CreateComponent, DetailLayerModalComponent, LayerStatusComponent, UpdateLayerModalComponent],
  imports: [
    CommonModule,
    GroupLayerConfigRoutingModule,
    ReusedModule,
    SharedModule
  ]
})
export class GroupLayerConfigModule { }
