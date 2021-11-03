import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ProcessManagementComponent } from './process-management.component';
import { DetailComponent } from './detail/detail.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ProcessManagementComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProcessManagementRoutingModule { }
