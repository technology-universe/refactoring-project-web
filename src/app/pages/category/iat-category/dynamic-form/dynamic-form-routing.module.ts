import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { HideComponent } from './hide/hide.component';
import { DetailComponent } from './detail/detail.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: MainComponent },
      { path: 'create', component: CreateComponent },
      { path: 'detail/:id', component: DetailComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'hide', component: HideComponent },
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DynamicFormRoutingModule {}
