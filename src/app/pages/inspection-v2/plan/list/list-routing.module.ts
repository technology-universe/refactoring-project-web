import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ListCreateComponent } from './create/create.component';
import { ListDetailComponent } from './detail/detail.component';
import { ListComponent } from './list.component';
import { ObjectComponent } from './object/object.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ListComponent },
  { path: 'create', canActivate: [AuthGuard], component: ListCreateComponent },
  {
    path: 'update/:id',
    canActivate: [AuthGuard],
    component: ListCreateComponent,
  },
  {
    path: 'detail/:id',
    canActivate: [AuthGuard],
    component: ListDetailComponent,
  },
  {
    path: 'object/:id',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./object/object.module').then((m) => m.ObjectModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ListRoutingModule {}
