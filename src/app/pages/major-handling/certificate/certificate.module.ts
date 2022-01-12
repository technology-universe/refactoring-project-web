import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CertificateRoutingModule } from './certificate-routing.module';
import { CertificateComponent } from './certificate.component';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [CertificateComponent, DetailComponent],
  imports: [
    CommonModule,
    CertificateRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class CertificateModule { }
