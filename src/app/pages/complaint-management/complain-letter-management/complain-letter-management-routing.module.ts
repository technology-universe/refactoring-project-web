import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ComplainLetterManagementComponent } from './complain-letter-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ComplainLetterManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ComplaintLetterManagementRoutingModule {}
