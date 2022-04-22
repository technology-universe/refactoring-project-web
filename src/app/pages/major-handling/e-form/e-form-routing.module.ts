import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { EFormComponent } from './e-form.component';
import { CreateComponent } from './create/create.component';
import { DesignComponent } from './design/design.component';
import { ViewComponent } from './design/view/view.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: EFormComponent },
  { path: 'create', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'design/:id', canActivate:[AuthGuard], component: DesignComponent },
  { path: 'design/view/:id', canActivate:[AuthGuard], component: ViewComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EFormRoutingModule { }
