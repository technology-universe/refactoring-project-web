import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AgrialIndustrialFacilityRoutingModule } from './agri-ind-facility-routing.module';
import { AgrialIndustrialFacilityComponent } from './agri-ind-facility.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { MapComponent } from './map/map.component';
import { SharedDataService } from '../../shared/services/shared-data.service';
import { ExtendedModule } from '../../extended.module';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
  declarations: [
    AgrialIndustrialFacilityComponent,
    DetailComponent,
    CreateComponent,
    MapComponent,
  ],
  imports: [
    CommonModule,
    AgrialIndustrialFacilityRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ExtendedModule,
    NgbDropdownModule
  ],
  providers: [SharedDataService],
})
export class AgrialIndustrialFacilityModule {}
