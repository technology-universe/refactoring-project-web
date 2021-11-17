import { Component, OnInit, ViewChildren, ElementRef, QueryList } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';

import { PlanModel } from '../../../shared/models/plan.model';
import { PlanService } from '../../../shared/services/plan.service';
import { TimeModel } from '../../../shared/models/time.model';
import { TimeService } from '../../../shared/services/time.service';
import { ValueTargetService } from '../../../shared/services/value-target.service';
import { ValueTargetListTargetModel } from '../../../shared/models/value-target-listtarget.model';

@Component({
  selector: 'app-report1-full',
  templateUrl: './report1-full.component.html',
  styleUrls: ['./report1-full.component.scss']
})
export class Report1FullComponent implements OnInit {
  @ViewChildren('report') reportElement: QueryList<ElementRef>;

  planId: string;
  planDetail: PlanModel;

  timeId: string;
  timeDetail: TimeModel;
  times: TimeModel[] = [];
  currentValueModel: ValueTargetListTargetModel[];
  month: number;
  year: number;

  data: any[] = [];

  module: string;

  constructor(private service: TimeService
    , private valueTargetService: ValueTargetService
    , private planService: PlanService
    , private timeService: TimeService

    , public toast: ToastrService
    , public translate: TranslateService
    , private routerService: Router
    , public activatedRoute: ActivatedRoute) {
    this.activatedRoute.queryParams.subscribe(params => {
      this.planId = params['PlanId'];
      this.timeId = params['TimeId'];
      this.module = params['Module'];
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.loadData_plan();
    this.loadData_times();
  }
  loadData_plan() {
    try {
      this.planService.getDetail(this.planId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.planDetail = result.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })

    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  async loadData_times() {
    try {
      const resultTime = <ApiReturnModel>await this.timeService.getDetail(this.timeId).toPromise();
      if (resultTime.code == 0) {
        this.timeDetail = resultTime.data;
        let t = new Date(this.timeDetail.startDate);
        this.month = t.getMonth() + 1;
        this.year = t.getFullYear();
      } else { this.toast.error(resultTime.message); }

      this.valueTargetService.getTimeList(this.planId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

          // Chỉ lấy số liệu chỉ tiêu đến thời điểm được chọn
          for (let i = 0; i < result.data.length; ++i) {
            if (result.data[i].order > this.timeDetail.order) {
              continue;
            }
            this.times.push(result.data[i]);
          }

          this.loadData_report();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  async loadData_report() {
    try {
      for (let i = 0; i < this.times.length; ++i) {
        const time = this.times[i];
        const result = <ApiReturnModel>await this.valueTargetService.getTargetList(this.planId, time.id).toPromise();
        if (result.code == 0) {
          let valueTargetListTargets: ValueTargetListTargetModel[];
          valueTargetListTargets = result.data;

          this.data.push(valueTargetListTargets);

          if (time.id == this.timeId) {
            this.currentValueModel = valueTargetListTargets;
          }

        } else {
          this.toast.error(result.message);
        }
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  exportExcel() {
    try {
      this.valueTargetService.exportReport(this.planId, this.timeId).subscribe(rs => {
        Basic.exportExcel(rs, "ValueTargetListTarget");
      })

    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  exportExcelFull() {
    try {
      this.valueTargetService.exportReportFull(this.planId, this.timeId).subscribe(rs => {
        Basic.exportExcel(rs, "ValueTargetListTarget");
      })

    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  back() {
    this.routerService.navigate(['indicators/planning/time', this.planId], { queryParams: { Module: this.module } });
  }

  printReport() {
    var printWindow = window.open('', 'PRINT', 'height=400,width=600');
    printWindow.document.write('<html><head><title>' + document.title + '</title>');

    printWindow.document.write(`<style>
      @media print {
        @page { margin: 0; }
        body { margin: 1.6cm; }
      }
      
      table, h2, h3, h4 {
          font-family: 'Times New Roman', Times, serif !important;
      }
      
      .MainTable td{
          border: 1px solid black;
          padding: 10px !important;
      }
      
      .MainTable_Header td{
          text-align: center;
          font-weight: bold;
      }
      
      .MainTable_SubHeader td{
          text-align: center;
      }
      
      .MainTable_Row td{
          text-align: center;
      }
      
      .MainTable_Row td:nth-child(2){
          text-align: left;
      }
      
      .MainTable_RowName {
          min-width: 150px;
      }</style>`);

    printWindow.document.write('<style>table { border-collapse: collapse; }</style>');

    printWindow.document.write('</head><body >');
    printWindow.document.write(this.reportElement.toArray()[0].nativeElement.innerHTML);
    printWindow.document.write('</body></html>');

    printWindow.document.close(); // necessary for IE >= 10
    printWindow.focus(); // necessary for IE >= 10*/

    printWindow.print();
    printWindow.close();
  }
}