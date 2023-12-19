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
    path: '',
    canActivateChild: [AuthGuard, AdminGuard],
    children: [
      {
        path: 'list',
        component: ListComponent,
      },
      {
        path: 'create',
        component: CreateComponent,
      },
      {
        path: 'update/:id',
        component: CreateComponent,
      },
      {
        path: 'preview/:dashboardCode',
        component: PreviewComponent,
      },
      {
        path: 'design/:dashboardCode',
        component: DesignComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DashboardRoutingModule {}
