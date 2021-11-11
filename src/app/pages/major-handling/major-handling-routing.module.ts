import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { MajorHandlingComponent } from './major-handling.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MajorHandlingComponent },
  { path: 'process-management', canLoad:[AuthGuard], loadChildren: () => import('./process-management/process-management.module').then(m => m.ProcessManagementModule) },
  { path: 'document-management', canLoad:[AuthGuard], loadChildren: () => import('./document-management/document-management.module').then(m => m.DocumentManagementModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MajorHandlingRoutingModule { }
