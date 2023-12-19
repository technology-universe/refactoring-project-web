import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { EFormComponent } from './e-form.component';
import { CreateComponent } from './create/create.component';
import { DesignComponent } from './design/design.component';
import { ViewComponent } from './design/view/view.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: EFormComponent },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'design/:id', component: DesignComponent },
      { path: 'design/view/:id', component: ViewComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EFormRoutingModule {}
