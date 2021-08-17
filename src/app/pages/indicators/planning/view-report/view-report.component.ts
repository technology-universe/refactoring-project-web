import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { TimeModel } from '../../shared/models/time.model';
import { TimeService } from '../../shared/services/time.service';
import { ValueTargetService } from '../../shared/services/value-target.service';
import { ValueTargetListTargetModel } from '../../shared/models/value-target-listtarget.model';


@Component({
  selector: 'app-view-report',
  templateUrl: './view-report.component.html',
  styleUrls: ['./view-report.component.scss']
})
export class ViewReportComponent implements OnInit {

  planId: string;
  planDetail: PlanModel;

  timeId: string;
  times: TimeModel[] = [];
  currentValueModel: ValueTargetListTargetModel[];

  data: any[] = [];

  constructor(private service: TimeService
    , private valueTargetService: ValueTargetService
    , private planService: PlanService

    , public toast: ToastrService
    , public translate: TranslateService
    , private routerService: Router
    , public activatedRoute: ActivatedRoute) {
    this.activatedRoute.params.subscribe(params => {
      this.planId = params.id;
    })

    this.activatedRoute.queryParams.subscribe(params => {
      this.timeId = params['TimeId'];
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
  loadData_times() {
    try {
      this.valueTargetService.getTimeList(this.planId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.times = result.data;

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
    /*     this.times.forEach(time => {
    
          try {
            this.valueTargetService.getTargetList(this.planId, time.id).subscribe(rs => {
              let result = rs as ApiReturnModel;
              if (result.code == 0) {
                let valueTargetListTargets: ValueTargetListTargetModel[];
                valueTargetListTargets = result.data;
    
                this.data.push(valueTargetListTargets);
              } else {
                this.toast.error(result.message);
              }
            }, error => {
              this.toast.error(error.statusText);
            })
          } catch (error) {
            this.toast.error(error.statusText);
          }
    
        }) */

    try {
      for (let i = 0; i < this.times.length; ++i) {
        const time = this.times[i];
        const result = <ApiReturnModel>await this.valueTargetService.getTargetList(this.planId, time.id).toPromise();
        if (result.code == 0) {
          let valueTargetListTargets: ValueTargetListTargetModel[];
          valueTargetListTargets = result.data;

          this.data.push(valueTargetListTargets);
          
          if(time.id == this.timeId){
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
      this.valueTargetService.exportReportFull(this.planId).subscribe(rs => {
        Basic.exportExcel(rs, "ValueTargetListTarget");
      })

    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  back() {
    this.routerService.navigate(['indicators/planning/time', this.planId], { queryParams: {} });
  }


}
