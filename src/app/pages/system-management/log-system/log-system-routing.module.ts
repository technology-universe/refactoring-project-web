import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { LogSystemComponent } from './log-system.component';
import { DetailComponent } from './tabs/database/detail/detail.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: LogSystemComponent },
      { path: 'detail/:id', component: DetailComponent }, //only for /database
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LogSystemRoutingModule {}
