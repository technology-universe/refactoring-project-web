import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { MainService } from '@core/services/main/main.service';
import { ESRReportForm } from '@app/shared/models/main.model';
import { ViewAttachFileModalComponent } from '@reused/view-attach-file-modal/view-attach-file-modal.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-report-form-management',
  templateUrl: './report-form-management.component.html',
  styleUrls: ['./report-form-management.component.scss'],
})
export class ReportFormManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViewAttachFileModalComponent)
  viewAttachFileModalComponent: ViewAttachFileModalComponent;
  @ViewChild(ConfirmModalComponent)
  confirmModalComponent: ConfirmModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listData: ESRReportForm[] = [];
  totalData: number = 0;

  // pagination
  page: number = 1;
  pageSize: number = 10;
  // search
  searchKey: string = '';
  // sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  title: string = 'report_form_management-modal-title-delete';
  subTitle: string = 'report_form_management-modal-subtitle-delete';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _router: Router,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _mainService: MainService,
    private _translateService: TranslateService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadData();
  }

  //#endregion

  //#region Data

  loadData() {
    this.isShowLoading = true;
    this._mainService
      .ESRReportForm_GetListPaging(
        this.sort,
        this.sortBy,
        this.page,
        this.pageSize,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.listData = data.content;
            this.totalData = data.totalElements;
            this.changeUrl();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this._toastService.error(error.message);
        }
      );
  }

  exportExcel(code: string) {
    this.isShowLoading = true;
    this._mainService.ESRReportForm_ExportExcel(code).subscribe(
      (rs) => {
        this.isShowLoading = false;
        saveAs(rs, `ReportForm_${code}`);
      },
      (error) => {
        this.isShowLoading = false;
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleGoToEditPage(data: ESRReportForm) {
    this._router.navigate([`report-form-management/update`, data.id], {
      queryParams: {},
    });
  }

  handleGoToCreatePage() {
    this._router.navigate([`report-form-management/create`], {
      queryParams: {},
    });
  }

  handleChangePage($event) {
    this.page = $event as number;
    this.loadData();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData();
  }

  handleViewAttachFile(data: ESRReportForm) {
    this.viewAttachFileModalComponent.open(data.excelTemplateURL);
  }

  handleExportReportForm(data) {
    const code = data.code;
    if (!code) return;

    const excelTemplateURL = data.excelTemplateURL;
    if (!excelTemplateURL) {
      const messageError = this._translateService.instant(
        'report_form_management-title-export_no_file'
      );
      this._toastService.warning(messageError);
      return;
    }

    this.exportExcel(code);
  }

  handleGoToDesignReportForm(data: ESRReportForm) {
    this._router.navigate([`report-form-management/design`, data.id], {
      queryParams: { code: data.code },
    });
  }

  handleOpenDeleteModal(data: ESRReportForm) {
    this.confirmModalComponent.open(data.id);
  }

  handleSubmitDelete(id: string) {
    this._mainService.ESRReportForm_Delete(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.loadData();
          this.confirmModalComponent.close();
          this._toastService.success(
            this._translateService.instant(
              'report_form_management-delete_success'
            )
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  //#endregion
}
