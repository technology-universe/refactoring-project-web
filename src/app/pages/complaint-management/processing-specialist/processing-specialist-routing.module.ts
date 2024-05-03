import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ProcessingSpecialistComponent } from './processing-specialist.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ProcessingSpecialistComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProcessingSpecialistRoutingModule {}
