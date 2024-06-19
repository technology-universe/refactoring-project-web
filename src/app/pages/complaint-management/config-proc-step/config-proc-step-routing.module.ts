import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ConfigProcStepComponent } from './config-proc-step.component';
import { ConfigUserComponent } from './config-user/config-user.component';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [AuthGuard],
    component: ConfigProcStepComponent,
  },
  {
    path: 'config-user/:id',
    canActivate: [AuthGuard],
    component: ConfigUserComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConfigProcStepManagementRoutingModule {}
