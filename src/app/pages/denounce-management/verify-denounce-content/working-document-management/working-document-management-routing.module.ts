import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { WorkingDocumentManagementComponent } from '@app/pages/denounce-management/verify-denounce-content/working-document-management/working-document-management.component';

const routes: Routes = [
  {
    path: ':denounceLetterCode',
    canActivate: [AuthGuard],
    component: WorkingDocumentManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkingDocumentManagementRoutingModule { }
