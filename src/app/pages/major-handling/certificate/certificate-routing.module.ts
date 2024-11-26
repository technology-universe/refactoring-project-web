import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { CertificateComponent } from './certificate.component';
import { DetailComponent } from './detail/detail.component';
// import { CreateComponent } from './create/create.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: CertificateComponent },
      { path: 'detail/:id', component: DetailComponent },
      // { path: 'update/:id', component: CreateComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CertificateRoutingModule {}
