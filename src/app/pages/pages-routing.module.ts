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
      {
        path: SystemRoutingEnum.DASHBOARD,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
      },
      {
        path: SystemRoutingEnum.USER_PROFILE,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./user/user.module').then((m) => m.UserModule),
      },
      {
        path: SystemRoutingEnum.ERROR,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./error-pages/error-pages.module').then(
            (m) => m.ErrorPagesModule
          ),
      },
      {
        path: `${SystemRoutingEnum.E_DATA_MANAGEMENT}/maps`,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./e-maps/data-management/data-management.module').then(
            (m) => m.DataManagementModule
          ),
      },
      {
        path: `${SystemRoutingEnum.E_DATA_MANAGEMENT}/phase`,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./e-maps/phase/phase.module').then(
            (m) => m.PhaseModule
          ),
      },
      {
        path: SystemRoutingEnum.DATA_MANAGEMENT,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./maps/data-management-ol/data-management.module').then(
            (m) => m.DataManagementModule
          ),
      },
      {
        path: `${SystemRoutingEnum.DATA_MANAGEMENT}/extended`,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./maps/extended/extended.module').then(
            (m) => m.ExtendedModule
          ),
      },
      {
        path: `${SystemRoutingEnum.DATA_MANAGEMENT}/certificate-log`,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./maps/license-history/license-history.module').then(
            (m) => m.LicenseHistoryModule
          ),
      },
      {
        path: `${SystemRoutingEnum.DATA_MANAGEMENT}/enterprise`,
        component: PageFrameComponent,
        data: {
          title: 'ent-management-title',
          icon: 'mdi mdi-office-building',
          breadcrumb: 'sidebar-menu-data_management',
          subBreadcrumb: 'ent-management-title',
        },
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './category/shared-category/enterprise/enterprise.module'
          ).then((m) => m.EnterpriseModule),
      },
      {
        path: `${SystemRoutingEnum.DATA_MANAGEMENT}/business-organization`,
        component: PageFrameComponent,
        data: {
          title: 'business-organization-management-title',
          icon: 'mdi mdi-office-building',
          breadcrumb: 'sidebar-menu-data_management',
          subBreadcrumb: 'business-organization-management-title',
        },
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './category/shared-category/business-organization/business-organization.module'
          ).then((m) => m.BusinessOrganizationModule),
      },
      {
        path: `${SystemRoutingEnum.INDUSTRIAL_PROMOTION}`,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./industrial-promotion/extended.module').then(
            (m) => m.ExtendedModule
          ),
      },
      {
        path: `${SystemRoutingEnum.COMPLAINT_MANAGEMENT}`,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./complaint-management/complaint-management.module').then(
            (m) => m.ComplaintManagementModule
          ),
      },
      {
        path: `${SystemRoutingEnum.DENOUNCE_MANAGEMENT}`,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./denounce-management/denounce-management.module').then(
            (m) => m.DenounceManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.LEGAL_MANAGEMENT,
        component: PageFrameComponent,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./legal-management/legal-management.module').then(
            (m) => m.LegalManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.LETTER,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./letter-management/letter-management.module').then(
            (m) => m.LetterManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.RECEIVING_CITIZENS,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./receiving-citizens/receiving-citizens.module').then(
            (m) => m.ReceivingCitizensModule
          ),
      },
      {
        path: SystemRoutingEnum.ZONING_MANAGEMENT,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./zoning-management-ol/zoning-management.module').then(
            (m) => m.ZoningManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.SYSTEM_MANAGEMENT,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./system-management/system-management.module').then(
            (m) => m.SystemManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.CATEGORY,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./category/category.module').then((m) => m.CategoryModule),
      },
      {
        path: SystemRoutingEnum.STATISTIC,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./statistic/statistic.module').then((m) => m.StatisticModule),
      },
      {
        path: SystemRoutingEnum.DATA_SHARING,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./data-sharing/data-sharing.module').then(
            (m) => m.DataSharingModule
          ),
      },
      {
        path: SystemRoutingEnum.SHARING + '/' + SystemRoutingEnum.DATA_SHARING,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./data-sharing/data-sharing.module').then(
            (m) => m.DataSharingModule
          ),
      },
      {
        path: SystemRoutingEnum.SHARING + '/lgsp',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./system-management/lgsp-connect/lgsp-connect.module').then(
            (m) => m.LgspConnectModule
          ),
      },
      {
        path: SystemRoutingEnum.BUSINESS_PROCESS,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./major-handling/major-handling.module').then(
            (m) => m.MajorHandlingModule
          ),
      },
      {
        path: SystemRoutingEnum.STATISTIC + '/certificate',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./major-handling/certificate/certificate.module').then(
            (m) => m.CertificateModule
          ),
      },
      {
        path: SystemRoutingEnum.INDICATOR,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./indicators/indicators.module').then(
            (m) => m.IndicatorsModule
          ),
      },
      {
        path: SystemRoutingEnum.DIGITIZED_RECORD,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./digitized-records/digitized-records.module').then(
            (m) => m.DigitizedRecordsModule
          ),
      },
      {
        path: SystemRoutingEnum.BUSINESS_REPORT,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./subtable/subtable.module').then((m) => m.SubtableModule),
      },
      {
        path: SystemRoutingEnum.INSPECTION,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./inspection/inspection.module').then(
            (m) => m.InspectionModule
          ),
      },
      {
        path: SystemRoutingEnum.INSPECTION_V2,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./inspection-v2/inspection.module').then(
            (m) => m.InspectionModule
          ),
      },
      {
        path: SystemRoutingEnum.FIELD_SURVEY,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./field-survey/field-survey.module').then(
            (m) => m.FieldSurveyModule
          ),
      },
      {
        path: SystemRoutingEnum.REPORT_FORM,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./report-form/report-form.module').then(
            (m) => m.ReportFormModule
          ),
      },
      {
        path: SystemRoutingEnum.REPORT_FORM_MANAGEMENT,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./report-form-management/report-form-management.module').then(
            (m) => m.ReportFormManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.VIOLATION,
        loadChildren: () =>
          import('./violation-management/violation-management.module').then(
            (m) => m.ViolationManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.PROMOTION_MANAGEMENT,
        loadChildren: () =>
          import('./promotion-management/promotion-management.module').then(
            (m) => m.PromotionManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.INTRODUCE,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./introduce/introduce.module').then((m) => m.IntroduceModule),
      },
      {
        path: SystemRoutingEnum.SYS_PARAM,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./sys-param/sys-param.module').then((m) => m.SysParamModule),
      },
      { path: '', redirectTo: SystemRoutingEnum.AUTH, pathMatch: 'full' },
      {
        path: SystemRoutingEnum.PERMISSION_V2,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./permissionv2/permission-v2.module').then((m) => m.PermissionV2Module),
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
