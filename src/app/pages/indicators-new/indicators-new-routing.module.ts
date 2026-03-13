import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PlanningComponent } from './planning/planning.component';
import { TargetComponent } from './target/target.component';
import { IconComponent } from './icon/icon.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: 'planning', component: PlanningComponent },
      { path: 'target', component: TargetComponent },
      { path: 'icon', component: IconComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})

export class IndicatorsNewRoutingModule { }
