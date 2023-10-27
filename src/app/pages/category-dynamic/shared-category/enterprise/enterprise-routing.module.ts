import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailComponent } from './detail/detail.component';
import { EnterpriseComponent } from './enterprise.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: EnterpriseComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EnterpriseRoutingModule { }
