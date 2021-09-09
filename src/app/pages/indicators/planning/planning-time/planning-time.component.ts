import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { TimeModel } from '../../shared/models/time.model';
import { TimeService } from '../../shared/services/time.service';
import { ValueTargetListTargetModel } from '../../shared/models/value-target-listtarget.model';
import { ValueTargetService } from '../../shared/services/value-target.service';

@Component({
  selector: 'app-planning-time',
  templateUrl: './planning-time.component.html',
  styleUrls: ['./planning-time.component.scss']
})
export class PlanningTimeComponent implements OnInit {

  planId: string;
  planDetail: PlanModel;
  activeUrl: string = "";

  times: TimeModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = '';

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  module: string;
  allowEdit: boolean;

  isLoading: boolean;

  constructor(private service: TimeService
    , private valueTargetService: ValueTargetService
    , private planService: PlanService

    , private router: Router
    , public toast: ToastrService
    , private routerService: Router
    , public activatedRoute: ActivatedRoute
    , public translate: TranslateService) {
    this.activatedRoute.params.subscribe(params => {
      this.planId = params.id;
    });
    this.activatedRoute.queryParams.subscribe(params => {
      this.module = params['Module'];
    });
    this.routerService.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.activeUrl = val.url;
      }
    })
    if (this.module == "report") { this.allowEdit = false } else { this.allowEdit = true }
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.isLoading = true;
      this.valueTargetService.getTimeList(this.planId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.times = result.data;
        } else {
          this.toast.error(result.message);
        }
        this.isLoading = false;
      }, error => {
        this.isLoading = false;
        this.toast.error(error.statusText);
      })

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

  searchData(sortOrder: string, sortBy: string, searchKey: string) {

  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    this.searchData(this.sortOrder, this.sortBy, this.searchKey);
  }

  create() {
    this.routerService.navigate(['indicators/planning/add-data', this.planId], { queryParams: { Module: this.module } });
  }

  edit(id: string) {
    this.routerService.navigate(['indicators/planning/add-data', this.planId], {
      queryParams: {
        TimeId: id,
        Module: this.module
      }
    });
  }

  addData(id: string) {
    this.routerService.navigate(['indicators/planning/add-data', id], { queryParams: {} });
  }

  addTime(id: string) {
    this.routerService.navigate(['indicators/planning/time', id], { queryParams: {} });
  }

  delete(id: string) {
    this.title = "indicator-valuetarget-confirmdelete_title";
    this.subTitle = "indicator-valuetarget-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  viewReport(id: string) {
    let queryParams = {
      PlanId: this.planId,
      TimeId: id,
      Report: this.planDetail.report,
      Module: this.module
    }

    if (this.planDetail.report == "1") {
      this.routerService.navigate(['indicators/planning/view-report/report1'], { queryParams });
    } else if (this.planDetail.report == "2") {
      this.routerService.navigate(['indicators/planning/view-report/report2'], { queryParams });
    } else {
      this.routerService.navigate(['indicators/planning/view-report/report3'], { queryParams });
    }
  }

  viewReportFull(id: string) {
    let queryParams = {
      PlanId: this.planId,
      TimeId: id,
      Report: this.planDetail.report,
      Module: this.module
    }

    if (this.planDetail.report == "1") {
      this.routerService.navigate(['indicators/planning/view-report/report1full'], { queryParams });
    } else if (this.planDetail.report == "2") {
      this.routerService.navigate(['indicators/planning/view-report/report2full'], { queryParams });
    } else {
      this.routerService.navigate(['indicators/planning/view-report/report3full'], { queryParams });
    }
  }

  back() {
    if (this.module == "planning") {
      this.routerService.navigate(['indicators/planning'], { queryParams: {} });
    } else if (this.module == "value") {
      this.routerService.navigate(['indicators/value-target'], { queryParams: {} });
    } else {
      this.routerService.navigate(['indicators/report'], { queryParams: {} });
    }
  }

  submit($event) {
    try {
      this.valueTargetService.deleteRange(this.planId, $event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("delete-success"));
          this.loadData();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      });

    } catch (error) {
      this.toast.error(error.statusText);
    }

    this.deleteModal.close();
  }

}
