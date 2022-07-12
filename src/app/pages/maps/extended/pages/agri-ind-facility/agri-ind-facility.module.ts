import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AgrialIndustrialFacilityRoutingModule } from './agri-ind-facility-routing.module';
import { AgrialIndustrialFacilityComponent } from './agri-ind-facility.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { PlaceComponent } from './place-integrated/place.component';
import { MapComponent } from './place-integrated/map/map.component';
import { SharedDataService } from '../../shared/services/shared-data.service';

@NgModule({
  declarations: [
    AgrialIndustrialFacilityComponent,
    DetailComponent,
    CreateComponent,
    PlaceComponent,
    MapComponent
  ],
  imports: [
    CommonModule,
    AgrialIndustrialFacilityRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ],
  providers: [
    SharedDataService
  ]
})
export class AgrialIndustrialFacilityModule { }
