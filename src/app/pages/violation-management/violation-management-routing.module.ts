import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PageFrameComponent } from '@app/shared/page-frame/page-frame.component';
const routes: Routes = [
  { path: '', redirectTo: 'inspectionteam-inspect', pathMatch: 'full' },
  { path: 'inspectionteam-inspect', canLoad:[AuthGuard], loadChildren: () => import('./inspectionteam-inspect/inspectionteam-inspect.module').then(m => m.InspectionteamInspectModule) },
  {
    path: 'violator-administrative-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./violator-administrative-management/violator-administrative-management.module').then(
        (m) => m.ViolatorAdministrativeManagementModule
      ),
  },
  {
    path: 'config-proc-step',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'violation_management-config_proc_step-page-title',
      icon: 'mdi mdi-card-bulleted-settings',
      breadcrumb: 'violation_management-page-title',
      subBreadcrumb: 'violation_management-config_proc_step-page-title',
    },
    loadChildren: () =>
      import('./config-proc-step/config-proc-step.module').then(
        (m) => m.ConfigProcStepModule
      ),
  },
  {
    path: 'submit-department-leader',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'violation_management-submit_department_leader-page-title',
      breadcrumb: 'violation_management-page-title',
      subBreadcrumb:
        'violation_management-submit_department_leader-page-title',
      baseStepCode: 'HAV_LEADER_ASSIGN',
      ShowPending: true,
    },
    loadChildren: () =>
      import('./violation-letter-doc-proc-step/violation-letter-doc-proc-step.module').then(
        (m) => m.ViolationLetterDocProcStepModule
      ),
  },
  {
    path: 'submit-devision-leader',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
        title: 'violation_management-submit_devision_leader-page-title',
        breadcrumb: 'violation_management-page-title',
        subBreadcrumb:
          'violation_management-submit_devision_leader-page-title',
        baseStepCode: 'HAV_LEADER_DEPT_ASSIGN',
      },
      loadChildren: () =>
        import('./violation-letter-doc-proc-step/violation-letter-doc-proc-step.module').then(
          (m) => m.ViolationLetterDocProcStepModule
        ),
    },
    {
    path: 'violation-letter-handling',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
        title: 'violation_management-violation_letter_handling-page-title',
        breadcrumb: 'violation_management-page-title',
        subBreadcrumb:
          'violation_management-violation_letter_handling-page-title',
        baseStepCode: 'HAV_HANDLE',
        showForwardButton: false,
    },
      loadChildren: () =>
        import('./violation-letter-doc-proc-step/violation-letter-doc-proc-step.module').then(
          (m) => m.ViolationLetterDocProcStepModule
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
export class ViolationManagementRoutingModule { }
