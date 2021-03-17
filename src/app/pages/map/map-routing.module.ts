import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { ArcgisComponent } from './arcgis/arcgis.component'
const routes: Routes = [
  { path: '', component: MainComponent },
  { path: 'map', component: ArcgisComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MapRoutingModule { }
