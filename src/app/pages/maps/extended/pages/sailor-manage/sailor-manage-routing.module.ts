import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SailorManageComponent } from './sailor-manage.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: SailorManageComponent },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'detail/:id', component: DetailComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SailorManageRoutingModule {}
