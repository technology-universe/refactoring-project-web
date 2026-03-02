import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@core/services/basic/basic.service';
import { ReportManagementService } from '../shared/services/report-management.service';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-management',
  templateUrl: './management.component.html',
  styleUrls: ['./management.component.scss'],
  providers: [ConfirmationService],
})
export class ManagementComponent implements OnInit {
  //#region Binding

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  loading = false;
  rows = 10;
  reportForms = [];
  totalRecords = 0;
  searchKey$ = new Subject<string>();
  page: number;
  searchKey: string = '';
  sort: string = 'asc';
  sortBy: string = 'code';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _reportManagementService: ReportManagementService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _confirmationService: ConfirmationService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'code';
    });

    this.searchKey$.pipe(debounceTime(300)).subscribe((searchKey) => {
      this.searchKey = searchKey;
      this._loadReportForms(1);
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {}

  //#endregion

  //#region Events

  handleLoadReportForms($event: LazyLoadEvent) {
    this._loadReportForms(+$event.first / this.rows + 1);
  }

  handleGoToCreatePage() {
    this._routerService.navigate(['report-form-v2/management/create']);
  }

  handleGoToUpdatePage(id: string) {
    this._routerService.navigate(['report-form-v2/management/update', id]);
  }

  handleOpenDeletePopup(id: string, name: string) {
    this._confirmationService.confirm({
      target: event.target,
      message: `Bạn có chắc chắn xóa biểu mẫu [${name}] không?`,
      acceptLabel: 'Đồng ý',
      rejectLabel: 'Hủy',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._reportManagementService.deleteReportTemplateById(id).subscribe(
          (rs) => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              this._toastrService.success(
                this._translateService.instant(
                  'extended-management-delete-success'
                )
              );
              this._loadReportForms(this.page);
            } else {
              if (!this._authService.checkInvalidResponse(result))
                this._toastrService.error(result.message);
            }
          },
          (error) => {
            this._toastrService.error(error.message);
          }
        );
      },
      reject: () => {},
    });
  }

  //#endregion

  //#region Remote

  private _loadReportForms(pageIndex = 1) {
    this.page = pageIndex;
    this.changeUrl();
    this.loading = true;

    this._reportManagementService
      .listPagingESRReportTemplate(
        pageIndex,
        this.rows,
        this.sort,
        this.sortBy,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          this.loading = false;
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            const data = result.data as ListPagingModel;
            if (data.content) {
              this.reportForms = data.content;
            }
            this.totalRecords = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this.loading = false;
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Operators

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  getStatusColor(statusCode: string): string {
    switch (statusCode) {
      case '0':
        return 'info';
      case '1':
        return 'success';
      case '2':
        return 'dark';

      default:
        return 'secondary';
    }
  }

  //#endregion
}
