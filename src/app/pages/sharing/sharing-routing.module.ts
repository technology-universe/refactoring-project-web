import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [  
  { path: 'data-sharing', canLoad:[AuthGuard], loadChildren: () => import('./data-sharing/data-sharing.module').then(m => m.DataSharingModule) },
  { path: 'lgsp', canLoad:[AuthGuard], loadChildren: () => import('./lgsp-connect/lgsp-connect.module').then(m => m.LgspConnectModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SharingRoutingModule { }
