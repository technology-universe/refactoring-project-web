import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { AdminGuard } from '@core/guard/admin.guard';
import { EntGuard } from '@core/guard/enterprise.guard';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { APP_BASE_HREF } from '@angular/common';
import { environment } from '@env/environment';
import { PagesComponent } from './pages.component';
import { UserAgreementGuard } from '@app/core/guard/user-agreement.guard';

const routes: Routes = [
  {
    path: '',
    component: PagesComponent,
    children: [
      {
        path: SystemRoutingEnum.DASHBOARD,
        loadChildren: () =>
          import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
      },
      {
        path: SystemRoutingEnum.USER_PROFILE,
        loadChildren: () =>
          import('./user/user.module').then((m) => m.UserModule),
      },
      {
        path: SystemRoutingEnum.ERROR,
        loadChildren: () =>
          import('./error-pages/error-pages.module').then(
            (m) => m.ErrorPagesModule
          ),
      },
      {
        path: SystemRoutingEnum.DATA_MANAGEMENT,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        redirectTo: `${SystemRoutingEnum.DATA_MANAGEMENT}/maps`,
        pathMatch: 'full',
      },
      {
        path: `${SystemRoutingEnum.DATA_MANAGEMENT}/maps`,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./maps/data-management-ol/data-management.module').then(
            (m) => m.DataManagementModule
          ),
      },
      {
        path: `${SystemRoutingEnum.DATA_MANAGEMENT}-dynamic/maps`,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import(
            './maps-dynamic/data-management-ol/data-management.module'
          ).then((m) => m.DataManagementModule),
      },
      {
        path: `${SystemRoutingEnum.DATA_MANAGEMENT}/extended`,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./maps/extended/extended.module').then(
            (m) => m.ExtendedModule
          ),
      },
      {
        path: SystemRoutingEnum.ZONING_MANAGEMENT,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./zoning-management-ol/zoning-management.module').then(
            (m) => m.ZoningManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.SYSTEM_MANAGEMENT,
        canLoad: [AdminGuard, UserAgreementGuard],
        canActivate: [AdminGuard, UserAgreementGuard],
        loadChildren: () =>
          import('./system-management/system-management.module').then(
            (m) => m.SystemManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.CATEGORY,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./category/category.module').then((m) => m.CategoryModule),
      },
      {
        path: SystemRoutingEnum.STATISTIC,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./statistic/statistic.module').then((m) => m.StatisticModule),
      },
      {
        path: SystemRoutingEnum.DATA_SHARING,
        canLoad: [AdminGuard, UserAgreementGuard],
        canActivate: [AdminGuard, UserAgreementGuard],
        loadChildren: () =>
          import('./data-sharing/data-sharing.module').then(
            (m) => m.DataSharingModule
          ),
      },
      {
        path: SystemRoutingEnum.SHARING + '/' + SystemRoutingEnum.DATA_SHARING,
        canLoad: [AdminGuard, UserAgreementGuard],
        canActivate: [AdminGuard, UserAgreementGuard],
        loadChildren: () =>
          import('./data-sharing/data-sharing.module').then(
            (m) => m.DataSharingModule
          ),
      },
      {
        path: SystemRoutingEnum.SHARING + '/lgsp',
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./system-management/lgsp-connect/lgsp-connect.module').then(
            (m) => m.LgspConnectModule
          ),
      },
      {
        path: SystemRoutingEnum.BUSINESS_PROCESS,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./major-handling/major-handling.module').then(
            (m) => m.MajorHandlingModule
          ),
      },
      {
        path: SystemRoutingEnum.STATISTIC + '/certificate',
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./major-handling/certificate/certificate.module').then(
            (m) => m.CertificateModule
          ),
      },
      {
        path: SystemRoutingEnum.INDICATOR,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./indicators/indicators.module').then(
            (m) => m.IndicatorsModule
          ),
      },
      {
        path: SystemRoutingEnum.DIGITIZED_RECORD,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./digitized-records/digitized-records.module').then(
            (m) => m.DigitizedRecordsModule
          ),
      },
      {
        path: SystemRoutingEnum.BUSINESS_REPORT,
        canLoad: [AuthGuard, EntGuard, UserAgreementGuard],
        canActivate: [AuthGuard, EntGuard, UserAgreementGuard],
        loadChildren: () =>
          import('./subtable/subtable.module').then((m) => m.SubtableModule),
      },
      {
        path: SystemRoutingEnum.INSPECTION,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./inspection/inspection.module').then(
            (m) => m.InspectionModule
          ),
      },
      {
        path: SystemRoutingEnum.FIELD_SURVEY,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./field-survey/field-survey.module').then(
            (m) => m.FieldSurveyModule
          ),
      },
      {
        path: SystemRoutingEnum.REPORT_FORM,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./report-form/report-form.module').then(
            (m) => m.ReportFormModule
          ),
      },
      {
        path: SystemRoutingEnum.REPORT_FORM_MANAGEMENT,
        canLoad: [UserAgreementGuard],
        canActivate: [UserAgreementGuard],
        loadChildren: () =>
          import('./report-form-management/report-form-management.module').then(
            (m) => m.ReportFormManagementModule
          ),
      },
      {
        path: SystemRoutingEnum.INTRODUCE,
        loadChildren: () =>
          import('./introduce/introduce.module').then((m) => m.IntroduceModule),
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
