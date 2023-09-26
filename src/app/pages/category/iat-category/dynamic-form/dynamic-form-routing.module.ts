import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { HideComponent } from './hide/hide.component';
import { DetailComponent } from './detail/detail.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'hide', canActivate: [AuthGuard], component: HideComponent },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DynamicFormRoutingModule {}
