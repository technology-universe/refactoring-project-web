import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DialogueResultManagementComponent } from './dialogue-result-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: DialogueResultManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DialogueResultManagementRoutingModule {}
