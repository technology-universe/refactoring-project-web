import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductSelfDeclarationProfileComponent } from './product-self-declaration-profile.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: ProductSelfDeclarationProfileComponent,
    canActivate: [AuthGuard],
  },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProductSelfDeclarationProfileRoutingModule {}
