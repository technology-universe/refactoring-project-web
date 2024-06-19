import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PageFrameComponent } from '@app/shared/page-frame/page-frame.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'complainant-management',
    pathMatch: 'full',
  },
  {
    path: 'complainant-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./complainant-management/complainant-management.module').then(
        (m) => m.ComplainantManagementModule
      ),
  },
  {
    path: 'complain-letter-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      baseStepCode: 'COMPLAIN_RECEIVE',
    },
    loadChildren: () =>
      import(
        './complain-letter-management/complain-letter-management.module'
      ).then((m) => m.ComplaintLetterManagementModule),
  },
  {
    path: 'config-proc-step',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./config-proc-step/config-proc-step.module').then(
        (m) => m.ConfigProcStepManagementModule
      ),
  },
  {
    path: 'submit-department-leader',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      baseStepCode: 'COMPLAIN_LEADER_DEPARMENT_COORDINATE',
    },
    loadChildren: () =>
      import('./complain-doc-proc-step/complain-doc-proc-step.module').then(
        (m) => m.ComplainDocProcStepModule
      ),
  },
  {
    path: 'submit-devision-leader',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      baseStepCode: 'COMPLAIN_LEADER_DEVISION_COORDINATE',
    },
    loadChildren: () =>
      import('./complain-doc-proc-step/complain-doc-proc-step.module').then(
        (m) => m.ComplainDocProcStepModule
      ),
  },
  {
    path: 'processing-specialist',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      baseStepCode: 'COMPLAIN_STAFF_EXECUTE',
    },
    loadChildren: () =>
      import('./complain-doc-proc-step/complain-doc-proc-step.module').then(
        (m) => m.ComplainDocProcStepModule
      ),
  },
  {
    path: 'resolving-complaint',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./resolving-complaint/resolving-complaint.module').then(
        (m) => m.ResolvingComplaintModule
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
    path: 'verify-complaint-content',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    loadChildren: () =>
      import('./verify-complaint-content/verify-complaint-content.module').then(
        (m) => m.VerifyComplaintContentModule
      ),
  },
  {
    path: 'verify-complaint-content/working-document-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './verify-complaint-content/working-document-management/working-document-management.module'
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
  exports: [RouterModule],
})
export class ComplaintManagementRoutingModule {}
