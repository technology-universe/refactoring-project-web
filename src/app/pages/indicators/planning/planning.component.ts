import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';

import { PlanModel } from '../shared/models/plan.model';
import { PlanService } from '../shared/services/plan.service';
import { TimeService } from '../shared/services/time.service';
import { TimeModel } from '../shared/models/time.model';
import { AppComponent } from '@app/app.component';

@Component({
  selector: 'app-planning',
  templateUrl: './planning.component.html',
  styleUrls: ['./planning.component.scss']
})
export class PlanningComponent implements OnInit {
  plans: PlanModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = '';
  year: string;

  years: string[] = [];

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  isLoading: boolean;

  constructor(private service: PlanService
    , private timeService: TimeService

    , private router: Router
    , public toast: ToastrService
    , private routerService: Router
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.year = (new Date()).getFullYear().toString();
    this.years = this.timeService.getYear();

    this.sortBy = "name";
    this.sortOrder = "asc";

    this.loadData();
  }

  loadData() {
    if (!this.year || this.year == "0") {
      this.loadAll_all();
    } else {
      this.loadData_byYear();
    }
  }

  loadAll_all() {
    try {
      this.service.search(this.sortBy, this.sortOrder, this.searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.plans = result.data;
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

  loadData_byYear() {
    this.isLoading = true;
    try {
      this.service.searchByYear(this.sortBy, this.sortOrder, this.searchKey, this.year).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.plans = result.data;
        } else {
          this.toast.error(result.message);
        }
        this.isLoading = false;
      }, error => {
        this.toast.error(error.statusText);
        this.isLoading = false;
      })
    } catch (error) {
      this.toast.error(error.statusText);
      this.isLoading = false;
    }
  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    this.loadData();
  }

  create() {
    this.routerService.navigate(['indicators/planning/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['indicators/planning/update', id], { queryParams: {} });
  }

  addData(id: string) {
    this.routerService.navigate(['indicators/planning/add-data', id], { queryParams: {} });
  }

  addTime(id: string) {
    this.routerService.navigate(['indicators/planning/time', id], { queryParams: { Module: "planning" } });
  }

  delete(id: string) {
    this.title = "indicator-plan-confirmdelete_title";
    this.subTitle = "indicator-plan-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    try {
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

    this.deleteModal.close();
  }
}
