import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { CreateComponent } from './create/create.component';
import { DesignComponent } from './design.component';
import { ViewComponent } from './view/view.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DesignComponent, pathMatch: 'full' },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'view/:id', canActivate: [AuthGuard], component: ViewComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DesignRoutingModule { }
