import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProvisionComponent } from './provision.component';
import { EntGuard } from '@app/core/guard/enterprise.guard';
import { ProvideReportComponent } from './provide-report/provide-report.component';

const routes: Routes = [
  { path: '', canActivate: [EntGuard], component: ProvisionComponent },
  { path: 'provide/:id', canActivate: [EntGuard], component: ProvideReportComponent },
//   { path: 'criteria-detail/:id', canActivate: [EntGuard], component: CriteriaDetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProvisionRoutingModule { }
