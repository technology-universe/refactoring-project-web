import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'SysCatParam',
    pathMatch: 'full',
  },
  {
    path: 'SysCatParam',
    canLoad: [AuthGuard],
    loadChildren: () => import('./type-param/type-param.module').then((m) => m.TypeParamModule),
  },
  // {
  //   path: 'SysParam',
  //   canLoad: [AuthGuard],
  //   loadChildren: () =>
  //     import('./param/param.module').then((m) => m.ParamModule),
  // }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SysParamRoutingModule {}
