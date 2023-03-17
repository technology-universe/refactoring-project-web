import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupLayerConfigComponent } from './group-layer-config.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: GroupLayerConfigComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GroupLayerConfigRoutingModule { }
