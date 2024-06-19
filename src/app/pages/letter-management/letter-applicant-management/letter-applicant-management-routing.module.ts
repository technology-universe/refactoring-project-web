import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { LetterApplicantManagementComponent } from '@app/pages/letter-management/letter-applicant-management/letter-applicant-management.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: LetterApplicantManagementComponent,
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LetterApplicantManagementRoutingModule { }
