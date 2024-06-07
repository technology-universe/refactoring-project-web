import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { LetterManagementComponent } from '@app/pages/letter-management/letter-management/letter-management.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: LetterManagementComponent,
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LetterManagementRoutingModule { }
