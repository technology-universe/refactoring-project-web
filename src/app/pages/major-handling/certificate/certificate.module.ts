import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CertificateRoutingModule } from './certificate-routing.module';
import { CertificateComponent } from './certificate.component';
import { DetailComponent } from './detail/detail.component';
import { FilterComponent } from './filter/filter.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [CertificateComponent, DetailComponent, FilterComponent],
  imports: [
    CommonModule,
    CertificateRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class CertificateModule { }
