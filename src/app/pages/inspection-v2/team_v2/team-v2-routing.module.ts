import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { TeamV2Component } from './team-v2.component';
import { TeamMemberDiaryComponent } from './team-member-diary/team-member-diary.component';
import { DeadlineDiaryComponent } from './deadline-diary/deadline-diary.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: TeamV2Component },
  { path: 'team', canActivate: [AuthGuard], component: TeamV2Component },
  { path: 'team/create', canActivate:[AuthGuard], component:CreateComponent},
  { path: 'team/update/:id', canActivate:[AuthGuard], component:CreateComponent},
  { path: 'team/detail/:id', canActivate:[AuthGuard], component:DetailComponent},
  { path: 'team/:inspectionTeamId/diary', canLoad:[AuthGuard], loadChildren: () => import('./diary/diary.module').then((m) => m.DiaryModule)},
  { path: 'team/:inspectionTeamId/activitySupervision', canLoad:[AuthGuard], loadChildren: () => import('./activity-supervision/activity-supervision.module').then((m) => m.ActivitySupervisionModule)},
  { path: 'team/:inspectionTeamId/teamMemberDiary', canActivate: [AuthGuard], component: TeamMemberDiaryComponent },
  { path: 'team/:inspectionTeamId/deadlineDiary', canActivate: [AuthGuard], component: DeadlineDiaryComponent },
  { path: 'team/result', canLoad:[AuthGuard], loadChildren: () => import('./inspection-result/inspection-result.module').then((m) => m.InspectionResultModule)},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TeamV2RoutingModule { }
