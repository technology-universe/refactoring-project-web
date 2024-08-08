import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ResolvingDenounceComponent } from '@app/pages/denounce-management/resolving-denounce/resolving-denounce.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ResolvingDenounceComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ResolvingDenounceRoutingModule { }
