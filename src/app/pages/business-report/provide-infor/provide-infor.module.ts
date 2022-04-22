import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ProvideInforRoutingModule } from './provide-infor-routing.module';
import { ProvideInforComponent } from './provide-infor.component';


@NgModule({
  declarations: [ProvideInforComponent],
  imports: [
    CommonModule,
    ProvideInforRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ProvideInforModule { }
