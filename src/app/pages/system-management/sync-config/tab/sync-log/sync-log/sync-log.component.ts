import { Component, OnInit, ViewChild } from '@angular/core';
import { SyncLogService } from '../../../../shared/services/sync-log.service';
import {
  SyncLogModel,
  SyncLogPagingModel,
} from '../../../../shared/models/sync-log.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { SortModalComponent } from '../../../sort-modal/sort-modal.component';
import { DateLib } from '@app/core/lib/date';

@Component({
  selector: 'app-sync-log',
  templateUrl: './sync-log.component.html',
  styleUrls: ['./sync-log.component.scss'],
})
export class SyncLogComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  logPaging: SyncLogPagingModel;
  listLog: SyncLogModel[] = [];
  //pagination
  pageIndex: number;
  pageSize: number = 10;
  searchKey: string = '';
  sortBy: string = 'createdAt';
  sortOrder: string = 'desc';
  filterMode: string = 'week';
  fromDate: string = DateLib.beforeToDate(7, 'YYYYMMDD');
  toDate: string = DateLib.afterToDate(1, 'YYYYMMDD');

  allPages: number;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(SortModalComponent) _filterModal: SortModalComponent;

  title: string;
  subTitle: string;
  modalType: string;

  constructor(
    public authService: AuthService,
    private router: Router,
    private service: SyncLogService,
    public toast: ToastrService,
    public activatedRoute: ActivatedRoute,
    public translate: TranslateService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.pageIndex = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sortOrder = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  ngOnInit(): void {
    this.getList(
      this.pageIndex,
      this.pageSize,
      this.sortBy,
      this.sortOrder,
      this.searchKey,
      { fromDate: this.fromDate, toDate: this.toDate }
    );
  }

  getList(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    this.service
      .getListPaging(
        pageIndex,
        pageSize,
        sortBy,
        sortOrder,
        searchKey,
        queryParams
      )
      .subscribe((data) => {
        let result = data as ApiReturnModel;
        if (result.code === 0) {
          this.logPaging = result.data as SyncLogPagingModel;
          this.listLog = this.logPaging.content;
          this.allPages = this.logPaging.totalElements;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      });
  }

  search($event) {
    this.pageIndex = 1;
    this.searchKey = $event['search_string'];

    this.getList(
      this.pageIndex,
      this.pageSize,
      this.sortBy,
      this.sortOrder,
      this.searchKey,
      { fromDate: this.fromDate, toDate: this.toDate }
    );
  }

  changePage($event) {
    this.pageIndex = $event as number;
    this.getList(
      this.pageIndex,
      this.pageSize,
      this.sortBy,
      this.sortOrder,
      this.searchKey,
      { fromDate: this.fromDate, toDate: this.toDate }
    );
  }

  openFilterAdv() {
    this._filterModal.open(this.filterMode, this.fromDate, this.toDate);
  }

  submitFilter($event) {
    this.filterMode = $event.mode;
    this.fromDate = $event.fromDate;
    this.toDate = $event.toDate;
    this._filterModal.close();
    this.pageIndex = 1;
    this.getList(
      this.pageIndex,
      this.pageSize,
      this.sortBy,
      this.sortOrder,
      this.searchKey,
      { fromDate: this.fromDate, toDate: this.toDate }
    );
  }
}
