import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';

import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';

import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';

import { TimeModel } from '../../shared/models/time.model';
import { TimeService } from '../../shared/services/time.service';

@Component({
  selector: 'app-view-data',
  templateUrl: './view-data.component.html',
  styleUrls: ['./view-data.component.scss']
})
export class ViewDataComponent implements OnInit {
  reports: ReportModel[] = [];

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

  reportId: string;

  times: TimeModel[] = [];
  
  constructor(private router: Router
    , private reportService: ReportService
    , private targetService: TargetService
    , public toast: ToastrService
    , private routerService: Router
    , public translate: TranslateService
    , public activatedRoute: ActivatedRoute
    , public timeService: TimeService) {
      this.activatedRoute.params.subscribe(params => {
        this.reportId = params.id;
      })

      //this.times = this.timeService.getList();

    }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.reports = this.targetService.getByReportId(this.reportId);
  }

  searchData(sortOrder: string, sortBy: string, searchKey: string) {

  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    this.searchData(this.sortOrder, this.sortBy, this.searchKey);
  }

  create() {
    this.routerService.navigate(['indicators/report/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['indicators/report/update', id], { queryParams: {} });
  }

  viewData(id: string) {
    this.routerService.navigate(['indicators/report/view-data', id], { queryParams: {} });
  }

  back() {
    this.routerService.navigate(['indicators/report/'], { queryParams: {} });
  }

  delete(id: string){
    this.title = "category-business-admstr-unit-type-confirmdelete_title";
    this.subTitle = "category-business-admstr-unit-type-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event){

  }



}
