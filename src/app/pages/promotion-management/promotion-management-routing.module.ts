import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PageFrameComponent } from '@app/shared/page-frame/page-frame.component';

const routes: Routes = [
  { path: '', redirectTo: 'm-document-management', pathMatch: 'full' },
  {
    path: 'm-document-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./document-management/document-management.module').then(
        (m) => m.DocumentManagementModule
      ),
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
      import('./promotion-program-doc-proc-step/promotion-program-doc-proc-step.module').then(
        (m) => m.PromotionProgramDocProcStepModule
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
      import('./promotion-program-doc-proc-step/promotion-program-doc-proc-step.module').then(
        (m) => m.PromotionProgramDocProcStepModule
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
      import('./promotion-program-doc-proc-step/promotion-program-doc-proc-step.module').then(
        (m) => m.PromotionProgramDocProcStepModule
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
    path: 'promotion-result',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./promotion-result/promotion-result.module').then(
        (m) => m.PromotionResultModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PromotionManagementRoutingModule { }
