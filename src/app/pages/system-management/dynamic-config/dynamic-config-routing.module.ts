import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { DynamicConfigComponent } from './dynamic-config.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DynamicConfigComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DynamicConfigRoutingModule {}
