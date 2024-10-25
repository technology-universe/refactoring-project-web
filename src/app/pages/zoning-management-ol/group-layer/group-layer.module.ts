import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GroupLayerRoutingModule } from './group-layer-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { GroupLayerComponent } from './group-layer.component';
import { SelectionGroupComponent } from './selection-group/selection-group.component';
import { GroupConfigComponent } from './group-config/group-config.component';
import { AddLayerModalComponent } from './group-config/add-layer-modal/add-layer-modal.component';
import { CreateComponent } from './selection-group/create/create.component';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';

@NgModule({
  declarations: [
    GroupLayerComponent,
    SelectionGroupComponent,
    GroupConfigComponent,
    AddLayerModalComponent,
    CreateComponent,
  ],
  imports: [
    CommonModule,
    GroupLayerRoutingModule,
    ReusedModule,
    SharedModule,
    TableModule,
    TooltipModule,
  ],
})
export class GroupLayerModule {}
