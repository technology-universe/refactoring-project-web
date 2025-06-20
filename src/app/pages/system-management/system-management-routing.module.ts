import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'user', pathMatch: 'full' },
  {
    path: 'user',
    canLoad: [AuthGuard],
    loadChildren: () => import('./user/user.module').then((m) => m.UserModule),
  },
  {
    path: 'user-saas',
    canLoad: [AuthGuard],
    loadChildren: () => import('./user-saas/user.module').then((m) => m.UserModule),
  },
  {
    path: 'token',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./token-user/token-user.module').then((m) => m.TokenUserModule),
  },
  {
    path: 'lgsp',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./lgsp-connect/lgsp-connect.module').then(
        (m) => m.LgspConnectModule
      ),
  },
  {
    path: 'enterprise',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./ent-management/ent-management.module').then(
        (m) => m.EntManagementModule
      ),
  },
  {
    path: 'permission',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./permission/permission.module').then((m) => m.PermissionModule),
  },
  {
    path: 'permission-saas',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./permission-saas/permission.module').then((m) => m.PermissionModule),
  },
  {
    path: 'mail',
    canLoad: [AuthGuard],
    loadChildren: () => import('./mail/mail.module').then((m) => m.MailModule),
  },
  {
    path: 'log',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./log-system/log-system.module').then((m) => m.LogSystemModule),
  },
  {
    path: 'log-user-requirement',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./log-user-requirement/log-user-requirement.module').then(
        (m) => m.LogUserRequirementModule
      ),
  },
  {
    path: 'backup',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./backup-data/backup-data.module').then(
        (m) => m.BackupDataModule
      ),
  },
  {
    path: 'business-process-config',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./business-process-config/business-process-config.module').then(
        (m) => m.BusinessProcessConfigModule
      ),
  },
  {
    path: 'business-process-permission',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './business-process-permission/business-process-permission.module'
      ).then((m) => m.BusinessProcessPermissionModule),
  },
  {
    path: 'sync-config',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./sync-config/sync-config.module').then(
        (m) => m.SyncConfigModule
      ),
  },
  {
    path: 'criteria-config',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./criteria-config/criteria-config.module').then(
        (m) => m.CriteriaConfigModule
      ),
  },
  {
    path: 'field-config',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./field-config/field-config.module').then(
        (m) => m.FieldConfigModule
      ),
  },
  {
    path: 'obj-class-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./obj-class-management/obj-class-management.module').then(
        (m) => m.ObjClassManagementModule
      ),
  },
  {
    path: 'obj-class-extend-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './obj-class-extend-management/obj-class-extend-management.module'
      ).then((m) => m.ObjClassExtendManagementModule),
  },
  {
    path: 'group-obj-class-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './group-obj-class-management/group-obj-class-management.module'
      ).then((m) => m.GroupObjClassManagementModule),
  },
  {
    path: 'criteria-obj-class-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './criteria-obj-class-management/criteria-obj-class-management.module'
      ).then((m) => m.CriteriaObjClassManagementModule),
  },
  {
    path: 'schedule',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./schedule/schedule.module').then((m) => m.ScheduleModule),
  },
  {
    path: 'group-layer',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./group-layer/group-layer.module').then(
        (m) => m.GroupLayerModule
      ),
  },
  {
    path: 'layer-config',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./group-layer-config/group-layer-config.module').then(
        (m) => m.GroupLayerConfigModule
      ),
  },
  {
    path: 'obj-field-management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./obj-field-management/obj-field-management.module').then(
        (m) => m.ObjFieldManagementModule
      ),
  },
  {
    path: 'privacy-policy',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './privacy-policy-management/privacy-policy-management.module'
      ).then((m) => m.PrivacyPolicyManagementModule),
  },
  {
    path: 'terms-of-use',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./terms-of-use-management/terms-of-use-management.module').then(
        (m) => m.TermsOfUseManagementModule
      ),
  },
  {
    path: 'user-agreement',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './user-agreement-management/user-agreement-management.module'
      ).then((m) => m.UserAgreementManagementModule),
  },
  {
    path: 'egov-report',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./egov-report/egov-report.module').then(
        (m) => m.EgovReportModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SystemManagementRoutingModule {}
