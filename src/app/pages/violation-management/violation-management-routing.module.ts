import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PageFrameComponent } from '@app/shared/page-frame/page-frame.component';
const routes: Routes = [
  { path: '', redirectTo: 'inspectionteam-inspect', pathMatch: 'full' },
  { path: 'inspectionteam-inspect', canLoad:[AuthGuard], loadChildren: () => import('./inspectionteam-inspect/inspectionteam-inspect.module').then(m => m.InspectionteamInspectModule) },
  {
    path: 'violator-administrative-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./violator-administrative-management/violator-administrative-management.module').then(
        (m) => m.ViolatorAdministrativeManagementModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ViolationManagementRoutingModule { }
