import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { UpdateInforComponent } from './update-infor/update-infor.component';
import { UpdatePwdComponent } from './update-pwd/update-pwd.component';
import { ScheduleComponent } from './schedule/schedule.component';
import { EntGuard } from '@core/guard/enterprise.guard';

const routes: Routes = [
  { path: '', redirectTo: 'detail', pathMatch: 'full' },
  { path: 'detail', canActivate: [EntGuard], component: MainComponent },
  { path: 'schedule/:id', canActivate: [EntGuard], component: ScheduleComponent },
  { path: 'change-password', canActivate: [EntGuard], component: UpdatePwdComponent },
  { path: 'update-information', canActivate: [EntGuard], component: UpdateInforComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule { }
