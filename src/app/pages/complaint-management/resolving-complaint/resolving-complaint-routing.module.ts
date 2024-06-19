import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ResolvingComplaintComponent } from './resolving-complaint.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ResolvingComplaintComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ResolvingComplaintRoutingModule {}
