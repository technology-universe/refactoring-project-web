import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';

import { ValueTargetModel } from '../../../shared/models/value-target.model';
import { ValueTargetListTargetModel } from '../../../shared/models/value-target-listtarget.model';
import { ValueTargetService } from '../../../shared/services/value-target.service';

@Component({
  selector: 'app-report3',
  templateUrl: './report3.component.html',
  styleUrls: ['./report3.component.scss']
})
export class Report3Component implements OnInit {

  planId: string;
  timeId: string;

  valueTargetListTargets : ValueTargetListTargetModel[];

  constructor(private valueTargetService: ValueTargetService
    , public toast: ToastrService
    , private routerService: Router
    , public activatedRoute: ActivatedRoute
    ) {
    this.activatedRoute.queryParams.subscribe(params => {
      this.planId = params['PlanId'];
      this.timeId = params['TimeId'];
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.valueTargetService.getTargetList(this.planId, this.timeId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.valueTargetListTargets = result.data;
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

  back() {
    this.routerService.navigate(['indicators/planning/time', this.planId], { queryParams: {} });
  }

  exportExcel(){  
    try {
      this.valueTargetService.exportTargetListToExcel(this.planId, this.timeId).subscribe(rs => {
        Basic.exportExcel(rs, "ValueTargetListTarget");
      })
    } catch (error) {
      this.toast.error(error.statusText);
    } 

  }

}
