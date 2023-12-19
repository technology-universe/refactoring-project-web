import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'process-management', pathMatch: 'full' },
  {
    path: 'process-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./process-management/process-management.module').then(
        (m) => m.ProcessManagementModule
      ),
  },
  {
    path: 'certificate',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./certificate/certificate.module').then(
        (m) => m.CertificateModule
      ),
  },
  {
    path: 'm-document-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./document-management/document-management.module').then(
        (m) => m.DocumentManagementModule
      ),
  },
  {
    path: 'create-document-tool',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./create-document-tool/create-document-tool.module').then(
        (m) => m.CreateDocumentToolModule
      ),
  },
  {
    path: 'a-document-approved',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./document-approved/document-approved.module').then(
        (m) => m.DocumentApprovedModule
      ),
  },
  {
    path: 'criteria-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./criteria-management/criteria-management.module').then(
        (m) => m.CriteriaManagementModule
      ),
  },
  {
    path: 'e-form',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./e-form/e-form.module').then((m) => m.EFormModule),
  },
  {
    path: 'doc-assign',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./business-process/doc-assign/doc-assign.module').then(
        (m) => m.DocAssignModule
      ),
  },
  {
    path: 'doc-approve',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./business-process/doc-approve/doc-approve.module').then(
        (m) => m.DocApproveModule
      ),
  },
  {
    path: 'doc-handle',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./business-process/doc-handle/doc-handle.module').then(
        (m) => m.DocHandleModule
      ),
  },
  {
    path: 'doc-check',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./business-process/doc-check/doc-check.module').then(
        (m) => m.DocCheckModule
      ),
  },
  {
    path: 'doc-return',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./business-process/doc-return/doc-return.module').then(
        (m) => m.DocReturnModule
      ),
  },
  {
    path: 'certificate-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./certificate-example/certificate-example.module').then(
        (m) => m.CertificateExampleModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MajorHandlingRoutingModule {}
