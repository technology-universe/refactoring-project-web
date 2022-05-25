import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PublicationComponent } from './publication.component';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PublicReportFormComponent } from './public-report-form/public-report-form.component';


const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: PublicationComponent },
  { path: 'public-report-form/:id',canActivate:[AuthGuard], component: PublicReportFormComponent },
  // { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
  // { path: 'criteria-detail/:id', canActivate: [AuthGuard], component: CriteriaDetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PublicationRoutingModule { }
