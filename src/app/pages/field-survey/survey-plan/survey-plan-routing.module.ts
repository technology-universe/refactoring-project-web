import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SurveyPlanComponent } from './survey-plan.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { SurveyorComponent } from './surveyor/surveyor.component';
import { PlaceComponent } from './place/place.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: SurveyPlanComponent },
      { path: 'detail/:id', component: DetailComponent },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'place/:id', component: PlaceComponent },
      { path: 'surveyor/:id', component: SurveyorComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SurveyPlanRoutingModule {}
