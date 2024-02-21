import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ObjectComponent } from './object.component';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ObjectCreateComponent } from './create/create.component';
import { ObjectDetailComponent } from './detail/detail.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ObjectComponent },
  {
    path: 'create',
    canActivate: [AuthGuard],
    component: ObjectCreateComponent,
  },
  {
    path: 'update/:objectId',
    canActivate: [AuthGuard],
    component: ObjectCreateComponent,
  },
  {
    path: 'detail/:objectId',
    canActivate: [AuthGuard],
    component: ObjectDetailComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ObjectRoutingModule {}
