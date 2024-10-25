import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { SelectboxComponent } from './reused/selectbox/selectbox.component';
// import { StageComponent } from './stage/stage.component';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'data', pathMatch: 'full' },
  { path: 'data', canActivate: [AuthGuard], component: MainComponent },
  { path: 'select', canActivate: [AuthGuard], component: SelectboxComponent },
  {
    path: 'stage',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./stage/stage.module').then((m) => m.StageModule),
  },
  {
    path: 'planning-results',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./planning-results/planning-results.module').then(
        (m) => m.PlanningResultsModule
      ),
  },
  {
    path: 'group-layer',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./group-layer/group-layer.module').then(
        (m) => m.GroupLayerModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ZoningManagementRoutingModule {}
