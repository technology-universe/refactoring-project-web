import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { ArcgisComponent } from './arcgis/arcgis.component'
import { SelectboxComponent } from './reused/selectbox/selectbox.component';

const routes: Routes = [
  { path: '', component: MainComponent },
  { path: 'map', component: ArcgisComponent},
  { path: 'select', component: SelectboxComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ZoningManagementRoutingModule { }
