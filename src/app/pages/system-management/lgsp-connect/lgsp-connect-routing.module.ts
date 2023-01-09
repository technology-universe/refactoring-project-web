import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { LgspConnectComponent } from './lgsp-connect.component';

const routes: Routes = [
  { path: '', component: LgspConnectComponent },
  { path: 'create', component: CreateComponent },
  { path: 'update/:id', component: CreateComponent },
  { path: 'detail/:id', component: DetailComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LgspConnectRoutingModule { }
