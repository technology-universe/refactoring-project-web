import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
const routes: Routes = [
  { path: '', redirectTo: 'inspectionteam-inspect', pathMatch: 'full' },
  { path: 'inspectionteam-inspect', canLoad:[AuthGuard], loadChildren: () => import('./inspectionteam-inspect/inspectionteam-inspect.module').then(m => m.InspectionteamInspectModule) }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ViolationManagementRoutingModule { }
