import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { MapComponent } from './map/map.component';
import { MapComponent as MapComponentOL } from './map-ol/map.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainComponent },
  { path: 'map', canActivate: [AuthGuard], component: MapComponent },
  { path: 'map-ol', canActivate: [AuthGuard], component: MapComponentOL }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataSharingRoutingModule { }
