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
    data: {
      title: 'complaint_management-complainant_management-page-title',
      icon: 'mdi mdi-account-multiple',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb: 'complaint_management-complainant_management-page-title',
    },
    loadChildren: () =>
      import('./complainant-management/complainant-management.module').then(
        (m) => m.ComplainantManagementModule
      ),
  },
  // {
  //   path: 'complain-letter-management',
  //   canLoad: [AuthGuard],
  //   component: PageFrameComponent,
  //   data: {
  //     title: 'complaint_management-complain_letter_management-page-title',
  //     icon: 'mdi mdi-file-edit',
  //     breadcrumb: 'complaint_management-page-title',
  //     subBreadcrumb:
  //       'complaint_management-complain_letter_management-page-title',
  //   },
  //   loadChildren: () =>
  //     import(
  //       './complain-letter-management/complain-letter-management.module'
  //     ).then((m) => m.ComplaintLetterManagementModule),
  // },
  {
    path: 'complain-letter-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'complaint_management-complain_letter_management-page-title',
      icon: 'mdi mdi-file-edit',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb:
        'complaint_management-complain_letter_management-page-title',
      baseStepCode: 'COMPLAIN_RECEIVE',
    },
    // loadChildren: () =>
    //   import('./complain-doc-proc-step/complain-doc-proc-step.module').then(
    //     (m) => m.ComplainDocProcStepModule
    //   ),
    loadChildren: () =>
      import(
        './complain-letter-management/complain-letter-management.module'
      ).then((m) => m.ComplaintLetterManagementModule),
  },
  {
    path: 'config-proc-step',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'complaint_management-config_proc_step-page-title',
      icon: 'mdi mdi-card-bulleted-settings',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb: 'complaint_management-config_proc_step-page-title',
    },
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
      title: 'complaint_management-submit_department_leader-page-title',
      icon: 'mdi mdi-file-move',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb: 'complaint_management-submit_department_leader-page-title',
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
      title: 'complaint_management-submit_devision_leader-page-title',
      icon: 'mdi mdi-file-move',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb: 'complaint_management-submit_devision_leader-page-title',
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
      title: 'complaint_management-processing_specialist-page-title',
      icon: 'mdi mdi-file-move',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb: 'complaint_management-processing_specialist-page-title',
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
    data: {
      title: 'complaint_management-resolving_complaint-page-title',
      icon: 'mdi mdi-file-move',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb: 'complaint_management-resolving_complaint-page-title',
    },
    loadChildren: () =>
      import('./resolving-complaint/resolving-complaint.module').then(
        (m) => m.ResolvingComplaintModule
      ),
  },
  {
    path: 'verification-team-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'complaint_management-verification_team_management-page-title',
      icon: 'mdi mdi-account-multiple',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb:
        'complaint_management-verification_team_management-page-title',
    },
    loadChildren: () =>
      import(
        './verification-team-management/verification-team-management.module'
      ).then((m) => m.VerificationTeamManagementModule),
  },
  {
    path: 'meeting-minutes-discuss-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title:
        'complaint_management-meeting_minutes_discuss_management-page-title',
      icon: 'mdi mdi-file-document-multiple',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb:
        'complaint_management-meeting_minutes_discuss_management-page-title',
    },
    // loadChildren: () =>
    //   import(
    //     './meeting-minutes-discuss-management/meeting-minutes-discuss-management.module'
    //   ).then((m) => m.MeetingMinutesManagementModule),
    loadChildren: () =>
      import(
        './dialogue-participant-management/dialogue-participant-management.module'
      ).then((m) => m.DialogueParticipantManagementModule),
  },
  {
    path: 'verify-complaint-content',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'complaint_management-verify_complaint_content-page-title',
      icon: 'mdi mdi-file-move',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb: 'complaint_management-verify_complaint_content-page-title',
    },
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
  // {
  //   path: 'dialogue-participant-management',
  //   canLoad: [AuthGuard],
  //   component: PageFrameComponent,
  //   data: {
  //     title: 'complaint_management-dialogue_participant_management-page-title',
  //     icon: 'mdi mdi-file-move',
  //     breadcrumb: 'complaint_management-page-title',
  //     subBreadcrumb:
  //       'complaint_management-dialogue_participant_management-page-title',
  //   },
  //   loadChildren: () =>
  //     import(
  //       './dialogue-participant-management/dialogue-participant-management.module'
  //     ).then((m) => m.DialogueParticipantManagementModule),
  // },
  {
    path: 'dialogue-result-management',
    canLoad: [AuthGuard],
    component: PageFrameComponent,
    data: {
      title: 'complaint_management-dialogue_result_management-page-title',
      icon: 'mdi mdi-file-move',
      breadcrumb: 'complaint_management-page-title',
      subBreadcrumb:
        'complaint_management-dialogue_result_management-page-title',
    },
    loadChildren: () =>
      import(
        './dialogue-result-management/dialogue-result-management.module'
      ).then((m) => m.DialogueResultManagementModule),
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
