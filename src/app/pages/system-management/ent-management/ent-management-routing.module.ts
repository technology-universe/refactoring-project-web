import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EntManagementComponent } from './ent-management.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: EntManagementComponent },
      { path: 'detail/:id', component: DetailComponent },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EntManagementRoutingModule {}
