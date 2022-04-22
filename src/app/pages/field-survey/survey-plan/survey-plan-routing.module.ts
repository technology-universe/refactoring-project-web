import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SurveyPlanComponent } from './survey-plan.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { SurveyorComponent } from './surveyor/surveyor.component';
import { PlaceComponent } from './place/place.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate:[AuthGuard], component: SurveyPlanComponent },
  { path: 'detail/:id', canActivate:[AuthGuard], component: DetailComponent },
  { path: 'create', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'place/:id', canActivate:[AuthGuard], component: PlaceComponent },
  { path: 'surveyor/:id', canActivate:[AuthGuard], component: SurveyorComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SurveyPlanRoutingModule { }
