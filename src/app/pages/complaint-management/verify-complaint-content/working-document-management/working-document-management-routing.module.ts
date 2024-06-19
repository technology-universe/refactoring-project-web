import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { WorkingDocumentManagementComponent } from './working-document-management.component';

const routes: Routes = [
  {
    path: ':complainLetterCode',
    canActivate: [AuthGuard],
    component: WorkingDocumentManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WorkingDocumentManagementRoutingModule {}
