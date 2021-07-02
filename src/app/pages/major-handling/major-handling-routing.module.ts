import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { MajorHandlingComponent } from './major-handling.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MajorHandlingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MajorHandlingRoutingModule { }
