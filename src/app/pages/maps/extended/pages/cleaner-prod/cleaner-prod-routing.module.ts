import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CleanerProdComponent } from './cleaner-prod.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate:[AuthGuard], component: CleanerProdComponent },
  { path: 'create', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'createByCode/:code', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'detail/:code', canActivate:[AuthGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CleanerProdRoutingModule { }
