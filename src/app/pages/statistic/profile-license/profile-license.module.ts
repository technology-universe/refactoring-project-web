import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { ProfileLicenseRoutingModule } from './profile-license-routing.module';
import { MainComponent } from './main/main.component';


@NgModule({
  declarations: [MainComponent],
  imports: [
    CommonModule,
    ProfileLicenseRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ProfileLicenseModule { }
