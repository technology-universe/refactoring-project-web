import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreatStatisticComponent } from './creat-statistic/creat-statistic.component';
import { StatisticComponent } from './statistic/statistic.component';

const routes: Routes = [
  {
    path: '',
    component: StatisticComponent,
  },
  {
    path:'create',
    component: CreatStatisticComponent
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StatisticRoutingModule { }
