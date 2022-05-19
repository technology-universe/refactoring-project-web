import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { PublicationComponent } from './publication.component';
import { DetailComponent } from './detail/detail.component';
import { CriteriaDetailComponent } from './criteria-detail/criteria-detail.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: PublicationComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
  { path: 'criteria-detail/:id', canActivate: [AuthGuard], component: CriteriaDetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PublicationRoutingModule { }
