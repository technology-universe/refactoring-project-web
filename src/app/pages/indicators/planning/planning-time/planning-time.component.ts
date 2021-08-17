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
    })
    this.routerService.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.activeUrl = val.url;
      }
    })
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.valueTargetService.getTimeList(this.planId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.times = result.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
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
    this.routerService.navigate(['indicators/planning/add-data', this.planId], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['indicators/planning/add-data', this.planId], {
      queryParams: {
        timeId: id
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

/*   viewReport(id: string) {
    let url = '';
    if (this.planDetail.report == '1')
      url = 'indicators/planning/view-report/report1';
    else if (this.planDetail.report == '2')
      url = 'indicators/planning/view-report/report2';
    else if (this.planDetail.report == '3')
      url = 'indicators/planning/view-report/report3';

    this.routerService.navigate([url], {
      queryParams: {
        PlanId: this.planId,
        Report: this.planDetail.report,
        TimeId: id
      }
    });
  } */

  viewReport(id: string) {
    this.routerService.navigate(['indicators/planning/view-report', this.planId], { queryParams: {
      PlanId: this.planId,
      Report: this.planDetail.report,
      TimeId: id
    }});
  }

  report(){
    this.routerService.navigate(['indicators/planning/view-report', this.planId], { queryParams: {} });
  }

  back() {
    this.routerService.navigate(['indicators/planning'], { queryParams: {} });
  }

  submit($event) {
    /*     try {
          this.service.delete($event).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              this.toast.success(this.translate.instant("delete-success"));
    
              this.loadData();
            } else {
              this.toast.error(result.message);
            }
          }, error => {
            this.toast.error(error.statusText);
          })
        } catch (error) {
          this.toast.error(error.statusText);
        }
    
        this.deleteModal.close(); */
  }

}
