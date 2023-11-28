import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { LogUserRequirementComponent } from './log-user-requirement.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: LogUserRequirementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LogSystemRoutingModule {}
