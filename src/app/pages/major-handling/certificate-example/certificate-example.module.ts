import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CertificateExampleRoutingModule } from './certificate-example-routing.module';
import { MainCertificateExampleComponent } from './main-certificate-example/main-certificate-example.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CreateCertificateSampleComponent } from './create-certificate-sample/create-certificate-sample.component';
import { ModelImportExcelComponent } from './model-import-excel/model-import-excel.component';


@NgModule({
  declarations: [MainCertificateExampleComponent, CreateCertificateSampleComponent, ModelImportExcelComponent],
  imports: [
    CommonModule,
    CertificateExampleRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class CertificateExampleModule { }
