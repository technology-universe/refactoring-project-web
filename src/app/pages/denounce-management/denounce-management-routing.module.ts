import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PageFrameComponent } from '@app/shared/page-frame/page-frame.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'applicant-denounce-management',
    pathMatch: 'full',
  },
  {
    path: 'applicant-denounce-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./applicant-denounce-management/applicant-denounce-management.module').then(
        (m) => m.ApplicantDenounceManagementModule
      ),
  },
  {
    path: 'denounce-letter-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      baseStepCode: 'DENOUNCE_RECEIVE',
    },
    loadChildren: () =>
      import(
        './denounce-letter-management/denounce-letter-management.module'
      ).then((m) => m.DenounceLetterManagementModule),
  },
  {
    path: 'config-proc-step',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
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
      baseStepCode: 'DENOUNCE_LEADER_DEPARMENT_COORDINATE',
    },
    loadChildren: () =>
      import('./denounce-doc-proc-step/denounce-doc-proc-step.module').then(
        (m) => m.DenounceDocProcStepModule
      ),
  },
  {
    path: 'submit-devision-leader',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      baseStepCode: 'DENOUNCE_LEADER_DEVISION_COORDINATE',
    },
    loadChildren: () =>
      import('./denounce-doc-proc-step/denounce-doc-proc-step.module').then(
        (m) => m.DenounceDocProcStepModule
      ),
  },
  {
    path: 'processing-specialist',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      baseStepCode: 'DENOUNCE_STAFF_EXECUTE',
    },
    loadChildren: () =>
      import('./denounce-doc-proc-step/denounce-doc-proc-step.module').then(
        (m) => m.DenounceDocProcStepModule
      ),
  },
  {
    path: 'resolving-denounce',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./resolving-denounce/resolving-denounce.module').then(
        (m) => m.ResolvingDenounceModule
      ),
  },
  {
    path: 'verification-team-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import(
        './verification-team-management/verification-team-management.module'
      ).then((m) => m.VerificationTeamManagementModule),
  },
  {
    path: 'meeting-minutes-discuss-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import(
        './meeting-minutes-member-management/meeting-minutes-member-management.module'
      ).then((m) => m.MeetingMinutesMemberManagementModule),
  },
  {
    path: 'verify-denounce-content',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./verify-denounce-content/verify-denounce-content.module').then(
        (m) => m.VerifyDenounceContentModule
      ),
  },
  {
    path: 'verify-denounce-content/working-document-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './verify-denounce-content/working-document-management/working-document-management.module'
      ).then((m) => m.WorkingDocumentManagementModule),
  },
  {
    path: 'meeting-minutes-result-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import(
        './meeting-minutes-result-management/meeting-minutes-result-management.module'
      ).then((m) => m.MeetingMinutesResultManagementModule),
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
export class DenounceManagementRoutingModule { }
