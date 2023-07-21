import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ICERoutingModule } from './industrial-cluster-ent-routing.module';
import { ICEComponent } from './industrial-cluster-ent.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { SelectionInsideLayerComponent } from './create/selection-inside-layer/selection-inside-layer.component';
import { MapModalComponent } from './map-modal/map-modal.component';
import { FillCoordinatesInputComponent } from './create/fill-coordinates-input/fill-coordinates-input.component';
import { ChildsComponent } from './childs/childs.component';
import { CreateChildComponent } from './childs/create-child/create-child.component';
import { EconomicTableComponent } from './economic-table/economic-table.component';

@NgModule({
  declarations: [ICEComponent, DetailComponent, CreateComponent, 
                SelectionInsideLayerComponent,
                MapModalComponent,
                FillCoordinatesInputComponent,
                ChildsComponent,
                CreateChildComponent,
                EconomicTableComponent, 
              ],
  imports: [
    CommonModule,
    ICERoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ]
})
export class ICEModule { }
