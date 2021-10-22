import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { DataRoutingModule } from './data-routing.module';
import { MainComponent } from './main/main.component';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { TabshareModule } from '../tabs/tabshare.module';
import { ReportDetailComponent } from './report-detail/report-detail.component';
import { ReportSaveModalComponent } from './report-save-modal/report-save-modal.component';
import { ListComponent } from './list/list.component';


@NgModule({
  declarations: [
    MainComponent, 
    ReportDetailComponent, 
    ReportSaveModalComponent, 
    ListComponent,
],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DataRoutingModule,
    NgxDaterangepickerMd.forRoot(),
    TabshareModule,
    
  ]
})
export class DataModule { }
