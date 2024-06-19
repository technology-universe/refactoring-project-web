import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PageFrameComponent } from '@app/shared/page-frame/page-frame.component';

const routes: Routes = [
    {
    path: '',
    redirectTo: 'letter-applicant-management',
    pathMatch: 'full',
  },
  {
    path: 'letter-applicant-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'letter_management-letter_applicant_management-page-title',
      icon: 'mdi mdi-account-multiple',
      breadcrumb: 'letter_management-page-title',
      subBreadcrumb: 'letter_management-letter_applicant_management-page-title',
    },
    loadChildren: () =>
      import('./letter-applicant-management/letter-applicant-management.module').then(
        (m) => m.LetterApplicantManagementModule
      ),
  },
  {
    path: 'config-proc-step',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'letter_management-config_proc_step-page-title',
      icon: 'mdi mdi-card-bulleted-settings',
      breadcrumb: 'letter_management-page-title',
      subBreadcrumb: 'letter_management-config_proc_step-page-title',
    },
    loadChildren: () =>
      import('./config-proc-step/config-proc-step.module').then(
        (m) => m.ConfigProcStepModule
      ),
  },
  {
    path: 'letter-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'letter_management-letter_management-page-title',
      icon: 'mdi mdi-file-edit',
      breadcrumb: 'letter_management-page-title',
      subBreadcrumb:
        'letter_management-letter_management-page-title',
    },
    loadChildren: () =>
      import(
        './letter-management/letter-management.module'
      ).then((m) => m.LettersManagementModule),
  },
  {
    path: 'submit-department-leader',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'letter_management-submit_department_leader-page-title',
      breadcrumb: 'letter_management-page-title',
      subBreadcrumb:
        'letter_management-submit_department_leader-page-title',
      baseStepCode: 'LTR_LEADER_ASSIGN',
      baseStepCodeAgain: 'LTR_LEADER_CHECK',
      ShowPending: true,
      showForwardFinishButton: true
    },
    loadChildren: () =>
      import('./letter-doc-proc-step/letter-doc-proc-step.module').then(
        (m) => m.LetterDocProcStepModule
      ),
  },
  {
    path: 'submit-devision-leader',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
        title: 'letter_management-submit_devision_leader-page-title',
        breadcrumb: 'letter_management-page-title',
        subBreadcrumb:
          'letter_management-submit_devision_leader-page-title',
        baseStepCode: 'LTR_LEADER_DEPT_ASSIGN',
      },
      loadChildren: () =>
        import('./letter-doc-proc-step/letter-doc-proc-step.module').then(
          (m) => m.LetterDocProcStepModule
        ),
    },
    {
    path: 'letter-handling',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
        title: 'letter_management-letter_handling-page-title',
        breadcrumb: 'letter_management-page-title',
        subBreadcrumb:
          'letter_management-letter_handling-page-title',
        baseStepCode: 'LTR_HANDLE',
        showForwardButton: false,
    },
      loadChildren: () =>
        import('./letter-doc-proc-step/letter-doc-proc-step.module').then(
          (m) => m.LetterDocProcStepModule
        ),
    },
  {
    path: ':page/document-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./document-management/document-management.module').then(
        (m) => m.DocumentManagementModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LetterManagementRoutingModule { }
