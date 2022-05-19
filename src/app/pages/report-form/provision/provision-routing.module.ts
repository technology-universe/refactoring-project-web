import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProvisionComponent } from './provision.component';
import { DetailComponent } from './detail/detail.component';
import { CriteriaDetailComponent } from './criteria-detail/criteria-detail.component';
import { EntGuard } from '@app/core/guard/enterprise.guard';

const routes: Routes = [
  { path: '', canActivate: [EntGuard], component: ProvisionComponent },
  { path: 'detail/:id', canActivate: [EntGuard], component: DetailComponent },
  { path: 'criteria-detail/:id', canActivate: [EntGuard], component: CriteriaDetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProvisionRoutingModule { }
