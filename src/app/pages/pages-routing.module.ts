import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { APP_BASE_HREF } from '@angular/common';
import { environment } from '@env/environment';
import { PagesComponent } from './pages.component';
import { PageFrameComponent } from '@app/shared/page-frame/page-frame.component';

const routes: Routes = [
  {
    path: '',
    component: PagesComponent,
    children: [
      // {
      //   path: SystemRoutingEnum.DASHBOARD,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
      // },
      // {
      //   path: SystemRoutingEnum.TRENDING,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./trending/trending.module').then((m) => m.TrendingModule),
      // },
      {
        path: SystemRoutingEnum.USER_PROFILE,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./user/user.module').then((m) => m.UserModule),
      },
      // {
      //   path: `${SystemRoutingEnum.E_DATA_MANAGEMENT}/maps`,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./e-maps/data-management/data-management.module').then(
      //       (m) => m.DataManagementModule
      //     ),
      // },
      // {
      //   path: `${SystemRoutingEnum.E_DATA_MANAGEMENT}/phase`,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./e-maps/phase/phase.module').then((m) => m.PhaseModule),
      // },
      // {
      //   path: SystemRoutingEnum.DATA_MANAGEMENT,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./maps/data-management-ol/data-management.module').then(
      //       (m) => m.DataManagementModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.DATA_MANAGEMENT + '-hni',
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./maps/data-management-hni/data-management.module').then(
      //       (m) => m.DataManagementModule
      //     ),
      // },
      // {
      //   path:
      //     SystemRoutingEnum.DATA_MANAGEMENT + '/' + SystemRoutingEnum.APPROVING,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./maps/approving/approving.module').then(
      //       (m) => m.ApprovingModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.DATA_MANAGEMENT + '-hni-v2',
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./maps/data-management-hni-v2/data-management.module').then(
      //       (m) => m.DataManagementModule
      //     ),
      // },
      // {
      //   path:
      //     SystemRoutingEnum.DATA_MANAGEMENT +
      //     '/' +
      //     SystemRoutingEnum.APPROVING +
      //     '-v2',
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./maps/approving-v2/approving.module').then(
      //       (m) => m.ApprovingModule
      //     ),
      // },
      // {
      //   path: `${SystemRoutingEnum.DATA_MANAGEMENT}/extended`,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./maps/extended/extended.module').then(
      //       (m) => m.ExtendedModule
      //     ),
      // },
      // {
      //   path: `${SystemRoutingEnum.DATA_MANAGEMENT}/certificate-log`,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./maps/license-history/license-history.module').then(
      //       (m) => m.LicenseHistoryModule
      //     ),
      // },
      // {
      //   path: `${SystemRoutingEnum.DATA_MANAGEMENT}/enterprise`,
      //   component: PageFrameComponent,
      //   data: {
      //     title: 'ent-management-title',
      //     icon: 'mdi mdi-office-building',
      //     breadcrumb: 'sidebar-menu-data_management',
      //     subBreadcrumb: 'ent-management-title',
      //   },
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import(
      //       './category/shared-category/enterprise/enterprise.module'
      //     ).then((m) => m.EnterpriseModule),
      // },
      // {
      //   path: `${SystemRoutingEnum.DATA_MANAGEMENT}/business-organization`,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import(
      //       './maps/business-organization/business-organization.module'
      //     ).then((m) => m.BusinessOrganizationModule),
      // },
      // {
      //   path: `${SystemRoutingEnum.INDUSTRIAL_PROMOTION}`,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./industrial-promotion/extended.module').then(
      //       (m) => m.ExtendedModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.ZONING_MANAGEMENT,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./zoning-management-ol/zoning-management.module').then(
      //       (m) => m.ZoningManagementModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.SYSTEM_MANAGEMENT,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./system-management/system-management.module').then(
      //       (m) => m.SystemManagementModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.CATEGORY,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./category/category.module').then((m) => m.CategoryModule),
      // },
      // {
      //   path: SystemRoutingEnum.STATISTIC,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./statistic/statistic.module').then((m) => m.StatisticModule),
      // },
      // {
      //   path: SystemRoutingEnum.DATA_SHARING,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./data-sharing/data-sharing.module').then(
      //       (m) => m.DataSharingModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.DATA_SHARING + '-qnh',
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./data-sharing-qnh/data-sharing.module').then(
      //       (m) => m.DataSharingModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.SHARING + '/' + SystemRoutingEnum.DATA_SHARING,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./data-sharing/data-sharing.module').then(
      //       (m) => m.DataSharingModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.SHARING + '/lgsp',
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./system-management/lgsp-connect/lgsp-connect.module').then(
      //       (m) => m.LgspConnectModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.BUSINESS_PROCESS,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./major-handling/major-handling.module').then(
      //       (m) => m.MajorHandlingModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.STATISTIC + '/certificate',
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./major-handling/certificate/certificate.module').then(
      //       (m) => m.CertificateModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.INDICATOR,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./indicators/indicators.module').then(
      //       (m) => m.IndicatorsModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.DIGITIZED_RECORD,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./digitized-records/digitized-records.module').then(
      //       (m) => m.DigitizedRecordsModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.BUSINESS_REPORT,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./subtable/subtable.module').then((m) => m.SubtableModule),
      // },
      // {
      //   path: SystemRoutingEnum.INSPECTION,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./inspection/inspection.module').then(
      //       (m) => m.InspectionModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.INSPECTION_V2,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./inspection-v2/inspection.module').then(
      //       (m) => m.InspectionModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.REPORT_FORM,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./report-form/report-form.module').then(
      //       (m) => m.ReportFormModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.REPORT_FORM_MANAGEMENT,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./report-form-management/report-form-management.module').then(
      //       (m) => m.ReportFormManagementModule
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.SYS_PARAM,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./sys-param/sys-param.module').then((m) => m.SysParamModule),
      // },
      // {
      //   path: SystemRoutingEnum.PERMISSION_V2,
      //   canLoad: [AuthGuard],
      //   loadChildren: () =>
      //     import('./permissionv2/permission-v2.module').then(
      //       (m) => m.PermissionV2Module
      //     ),
      // },
      // {
      //   path: SystemRoutingEnum.RPA,
      //   canLoad: [AuthGuard],
      //   loadChildren: () => import('./rpa/rpa.module').then((m) => m.RpaModule),
      // },
      {
        path: SystemRoutingEnum.REPORT_FORM + '-v2',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./report-form-v2/report-form.module').then(
            (m) => m.ReportFormModule
          ),
      },
      {
        path: SystemRoutingEnum.ERROR,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./error-pages/error-pages.module').then(
            (m) => m.ErrorPagesModule
          ),
      },
      { path: '', redirectTo: SystemRoutingEnum.AUTH, pathMatch: 'full' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  providers: [{ provide: APP_BASE_HREF, useValue: environment.BASE_HREF }],
  exports: [RouterModule],
})
export class PagesRoutingModule {}
