import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
// import { MainComponent } from './main/main.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { MainClusterComponent } from './main-cluster/main.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'maps-extra',
    pathMatch: 'full',
  },
  // {
  //   path: 'maps',
  //   canActivate: [AuthGuard],
  //   component: MainComponent,
  // },
  {
    path: 'maps-extra',
    canActivate: [AuthGuard],
    component: MainClusterComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DataManagementRoutingModule {}
