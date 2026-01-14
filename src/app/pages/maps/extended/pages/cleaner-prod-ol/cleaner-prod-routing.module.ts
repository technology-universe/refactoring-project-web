import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CleanerProdComponent } from './cleaner-prod.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: CleanerProdComponent },
      { path: 'create', component: CreateComponent },
      { path: 'createByCode/:code', component: CreateComponent },
      { path: 'update/:code/:id', component: CreateComponent },
      { path: 'detail/:code', component: DetailComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CleanerProdRoutingModule {}
