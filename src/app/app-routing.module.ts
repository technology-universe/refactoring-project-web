import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { AdminGuard } from '@core/guard/admin.guard';

const routes: Routes = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  { path: 'auth', loadChildren: () => import('./pages/auth/auth.module').then(m => m.AuthModule) },  
  { path: 'user', canLoad:[AuthGuard], loadChildren: () => import('./pages/user/user.module').then(m => m.UserModule) },
  { path: 'error', loadChildren: () => import('./pages/error-pages/error-pages.module').then(m => m.ErrorPagesModule) },
  { path: 'data-management', redirectTo: 'data-management/maps', pathMatch: 'full' },
  { path: 'data-management/maps', canLoad:[AuthGuard], loadChildren: () => import('./pages/maps/data-management/data-management.module').then(m => m.DataManagementModule) },
  { path: 'data-management/extended', canLoad:[AuthGuard], loadChildren: () => import('./pages/maps/extended/extended.module').then(m => m.ExtendedModule) },
  { path: 'zoning-management', canLoad:[AuthGuard], loadChildren: () => import('./pages/zoning-management/zoning-management.module').then(m => m.ZoningManagementModule) },
  { path: 'system-management', canLoad:[AdminGuard], loadChildren: () => import('./pages/system-management/system-management.module').then(m => m.SystemManagementModule) },
  { path: 'category', canLoad:[AuthGuard], loadChildren: () => import('./pages/category/category.module').then(m => m.CategoryModule) },
  { path: 'statistic', canLoad:[AuthGuard], loadChildren: () => import('./pages/statistic/statistic.module').then(m => m.StatisticModule) },
  { path: 'data-sharing', canLoad:[AdminGuard], loadChildren: () => import('./pages/data-sharing/data-sharing.module').then(m => m.DataSharingModule) },
  { path: 'major-handling', canLoad:[AuthGuard], loadChildren: () => import('./pages/major-handling/major-handling.module').then(m => m.MajorHandlingModule) },
  { path: 'indicators', canLoad:[AuthGuard], loadChildren: () => import('./pages/indicators/indicators.module').then(m => m.IndicatorsModule) },
  { path: 'business-report', canLoad:[AuthGuard], loadChildren: () => import('./pages/business-report/business-report.module').then(m => m.BusinessReportModule) },
  { path: 'digitized-records', canLoad:[AuthGuard], loadChildren: () => import('./pages/digitized-records/digitized-records.module').then(m => m.DigitizedRecordsModule) },
  { path: 'subtable', canLoad:[AuthGuard], loadChildren: () => import('./pages/subtable/subtable.module').then(m => m.SubtableModule) },
  { path: 'inspection', canLoad:[AuthGuard], loadChildren: () => import('./pages/inspection/inspection.module').then(m => m.InspectionModule) },
  { path: '**', redirectTo: 'error'},
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
