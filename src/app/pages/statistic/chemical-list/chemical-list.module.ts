import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@app/shared/shared.module";
import { ReusedModule } from "@app/reused/reused.module";
import { ChemicalListRoutingModule } from "./chemical-list-routing.module";
import {
  MainComponent,
  NgbDateCustomParserFormatter,
} from "./main/main.component";
import { NgxDaterangepickerMd } from "ngx-daterangepicker-material";
import { TabshareModule } from '../data-inspection/tabs/tabshare.module';
import { ReportDetailComponent } from "./report-detail/report-detail.component";
import { ReportSaveModalComponent } from "./report-save-modal/report-save-modal.component";
import { ListComponent } from "./list/list.component";
import { NgbDateParserFormatter } from "@ng-bootstrap/ng-bootstrap";

@NgModule({
  declarations: [
    MainComponent,
    ReportDetailComponent,
    ReportSaveModalComponent,
    ListComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ChemicalListRoutingModule,
    NgxDaterangepickerMd.forRoot(),
    TabshareModule,
  ],
  providers: [
    {
      provide: NgbDateParserFormatter,
      useClass: NgbDateCustomParserFormatter,
    },
  ],
})
export class ChemicalListModule { }
