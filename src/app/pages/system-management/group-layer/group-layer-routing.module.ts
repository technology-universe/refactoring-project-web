import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupLayerComponent } from './group-layer.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: GroupLayerComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GroupLayerRoutingModule { }
