import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { FieldSurveyRoutingEnum } from './shared/enums/routing.enum';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: FieldSurveyRoutingEnum.SURVEY_HISTORY,
        pathMatch: 'full',
      },
      {
        path: FieldSurveyRoutingEnum.SURVEY_HISTORY,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./survey-history/survey-history.module').then(
            (m) => m.SurveyHistoryModule
          ),
      },
      {
        path: FieldSurveyRoutingEnum.SURVEY_PLAN,
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./survey-plan/survey-plan.module').then(
            (m) => m.SurveyPlanModule
          ),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FieldSurveyRoutingModule {}
