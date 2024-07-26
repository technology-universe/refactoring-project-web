import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'composite-1',
    pathMatch: 'full',
  },
  {
    path: 'composite-1',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./composite/composite.module').then((m) => m.CompositeModule),
  },
  {
    path: 'form-2-xld',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./form-2-xld/form-management.module').then(
        (m) => m.FormManagementModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReceivingCitizensRoutingModule {}
