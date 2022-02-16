import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { MainCertificateExampleComponent } from './main-certificate-example/main-certificate-example.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainCertificateExampleComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CertificateExampleRoutingModule { }
