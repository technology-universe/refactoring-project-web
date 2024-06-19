import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { ProfileLicenseRoutingModule } from './profile-license-routing.module';
import {
  MainComponent,
  NgbDateCustomParserFormatter,
} from './main/main.component';
import { ProfileLicenseDetailComponent } from './profile-license-detail/profile-license-detail.component';
import { TabsChartLicenseComponent } from './tabs/tabs-chart-license/tabs-chart-license.component';
import { TabsRecordLicenseComponent } from './tabs/tabs-record-license/tabs-record-license.component';
import { TabsCountLicenseComponent } from './tabs/tabs-count-license/tabs-count-license.component';
import { ListComponent } from './list/list.component';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
  declarations: [
    MainComponent,
    ProfileLicenseDetailComponent,
    TabsChartLicenseComponent,
    TabsRecordLicenseComponent,
    TabsCountLicenseComponent,
    ListComponent,
  ],
  imports: [
    CommonModule,
    ProfileLicenseRoutingModule,
    SharedModule,
    ReusedModule,
  ],
  providers: [
    { provide: NgbDateParserFormatter, useClass: NgbDateCustomParserFormatter },
  ],
})
export class ProfileLicenseModule {}
