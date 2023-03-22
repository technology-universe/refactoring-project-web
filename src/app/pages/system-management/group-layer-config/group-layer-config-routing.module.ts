import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupLayerConfigComponent } from './group-layer-config.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailComponent } from './layer-config/detail/detail.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: GroupLayerConfigComponent },
  { path: '**', redirectTo:'', pathMatch: 'full'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GroupLayerConfigRoutingModule { }
