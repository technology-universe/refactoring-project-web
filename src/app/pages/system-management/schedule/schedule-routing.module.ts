import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ScheduleComponent } from './schedule.component';
import { WorkComponent } from './work/work.component';
import { DayOffComponent } from './day-off/day-off.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ScheduleComponent},
  { path: 'work', canActivate: [AuthGuard], component: WorkComponent},
  { path: 'day-off', canActivate: [AuthGuard], component: DayOffComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ScheduleRoutingModule { }
