import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { CreateCertificateSampleComponent } from './create-certificate-sample/create-certificate-sample.component';
import { MainCertificateExampleComponent } from './main-certificate-example/main-certificate-example.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainCertificateExampleComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateCertificateSampleComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CertificateExampleRoutingModule { }
