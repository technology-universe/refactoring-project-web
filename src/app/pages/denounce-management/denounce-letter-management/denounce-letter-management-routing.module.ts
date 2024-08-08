import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { DenounceLetterManagementComponent } from '@app/pages/denounce-management/denounce-letter-management/denounce-letter-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: DenounceLetterManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DenounceLetterManagementRoutingModule { }
