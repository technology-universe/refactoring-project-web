import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { CreatStatisticComponent } from './creat-statistic.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: CreatStatisticComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabReportRoutingModule { }
