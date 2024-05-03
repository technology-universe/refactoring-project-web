import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ResolvingDecisionManagementComponent } from './resolving-decision-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ResolvingDecisionManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ResolvingDecisionManagementRoutingModule {}
