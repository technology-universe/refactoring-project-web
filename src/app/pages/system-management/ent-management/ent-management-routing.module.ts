import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EntManagementComponent } from './ent-management.component';
import { DetailComponent } from './detail/detail.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: EntManagementComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EntManagementRoutingModule { }
