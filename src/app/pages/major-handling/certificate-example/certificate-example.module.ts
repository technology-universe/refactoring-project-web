import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CertificateExampleRoutingModule } from './certificate-example-routing.module';
import { MainCertificateExampleComponent } from './main-certificate-example/main-certificate-example.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';


@NgModule({
  declarations: [MainCertificateExampleComponent],
  imports: [
    CommonModule,
    CertificateExampleRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class CertificateExampleModule { }
