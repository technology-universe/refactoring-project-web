import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { ListComponent } from './list/list.component';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PreviewComponent } from './list/preview/preview.component';
import { DesignComponent } from './list/design/design.component';
import { CreateComponent } from './list/create/create.component';
import { AdminGuard } from '@app/core/guard/admin.guard';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: DashboardComponent,
  },
  {
    path: 'list',
    canActivate: [AdminGuard],
    component: ListComponent,
  },
  {
    path: 'create',
    canActivate: [AdminGuard],
    component: CreateComponent,
  },
  {
    path: 'update/:id',
    canActivate: [AdminGuard],
    component: CreateComponent,
  },
  {
    path: 'preview/:dashboardCode',
    canActivate: [AdminGuard],
    component: PreviewComponent,
  },
  {
    path: 'design/:dashboardCode',
    canActivate: [AdminGuard],
    component: DesignComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DashboardRoutingModule {}
