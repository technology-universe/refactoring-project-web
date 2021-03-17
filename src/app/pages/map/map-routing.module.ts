import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { ArcgisComponent } from './arcgis/arcgis.component'
import { TextEditorComponent } from './text-editor/text-editor.component'

const routes: Routes = [
  { path: '', component: MainComponent },
  { path: 'map', component: ArcgisComponent},
  { path: "text", component: TextEditorComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MapRoutingModule { }
