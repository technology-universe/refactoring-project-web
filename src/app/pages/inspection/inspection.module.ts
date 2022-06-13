import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { InspectionRoutingModule } from "./inspection-routing.module";
import { ReportService } from './shared/services/report.service';

@NgModule({
  declarations: [],
  imports: [CommonModule, InspectionRoutingModule],
  providers :[
    ReportService
  ]
})
export class InspectionModule { }
