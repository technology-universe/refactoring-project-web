import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagementComponent } from './management.component';
import { DesignComponent } from './design/design.component';
import { DetailComponent } from './detail/detail.component';
import { CriteriaDetailComponent } from './criteria-detail/criteria-detail.component';
import { AdminGuard } from '@app/core/guard/admin.guard';

const routes: Routes = [
  { path: '', canActivate: [AdminGuard], component: ManagementComponent },
  { path: 'detail/:id', canActivate: [AdminGuard], component: DetailComponent },
  { path: 'criteria-detail/:id', canActivate: [AdminGuard], component: CriteriaDetailComponent },
  { path: 'design', canLoad: [AdminGuard], loadChildren: () => import('./design/design.module').then(m => m.DesignModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ManagementRoutingModule { }
