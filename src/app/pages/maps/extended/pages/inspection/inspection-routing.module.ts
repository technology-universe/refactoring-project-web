import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { InspectionComponent } from './inspection.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
const routes: Routes = [
  { path: '', canActivate:[AuthGuard], component: InspectionComponent },
  { path: 'create', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'createByCode/:code', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'detail/:code', canActivate:[AuthGuard], component: DetailComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InspectionRoutingModule { }
