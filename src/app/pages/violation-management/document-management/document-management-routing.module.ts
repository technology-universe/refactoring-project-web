import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { DetailDocumentComponent } from '@app/pages/violation-management/document-management/detail-document/detail-document.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        children: [
          {
            path: ':AdmstrViolationPBDocProcStepId/:AdmstrViolationPBId',
            component: DetailDocumentComponent,
          },
        ],
      },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocumentManagementRoutingModule { }
