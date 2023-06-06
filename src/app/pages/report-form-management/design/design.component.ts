import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { MainService } from '@core/services/main/main.service';
import {
  ESRReportForm,
  ESRReportFormVariable,
} from '@app/shared/models/main.model';
import { ViewAttachFileModalComponent } from '@reused/view-attach-file-modal/view-attach-file-modal.component';
import { CreateInputComponent } from './create-input/create-input.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-design',
  templateUrl: './design.component.html',
  styleUrls: ['./design.component.scss'],
})
export class DesignComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViewAttachFileModalComponent)
  viewAttachFileModalComponent: ViewAttachFileModalComponent;
  @ViewChild(CreateInputComponent) createInputComponent: CreateInputComponent;
  @ViewChild(ConfirmModalComponent)
  confirmModalComponent: ConfirmModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataId: string = '';
  reportFormCode: string = '';
  showingData: ESRReportFormVariable[] = [];
  totalData: number = 0;

  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'desc';
  sortBy: string = 'InputNameOnFile';
  title: string = 'report_form_management-design_delete_title';
  subTitle: string = 'report_form_management-design_delete_subtitle';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _router: Router,
    private _toastService: ToastrService,
    private _translateService: TranslateService
  ) {
    this._activatedRoute.queryParams.subscribe((params) => {
      this.reportFormCode = params.code;
    });
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadData(this.reportFormCode);
  }

  //#endregion

  //#region Data

  loadData(code: string) {
    this.isShowLoading = true;
    this._mainService.ESRReportFormVariable_GetListByFormCode(code).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          this.showingData = result.data;
          this.totalData = this.showingData.length;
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

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event;
  }

  handleOpenCreateModal() {
    const data = {
      reportFormCode: this.reportFormCode,
    } as ESRReportFormVariable;
    this.createInputComponent.open(data, 'create');
  }

  handleOpenEditModal(data) {
    this.createInputComponent.open(data, 'update');
  }

  handleOpenDeleteModal(data: ESRReportForm) {
    this.confirmModalComponent.open(data);
  }

  handleSubmitDelete(data: ESRReportForm) {
    this._mainService.ESRReportFormVariable_Delete(data.id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.loadData(this.reportFormCode);
          this.confirmModalComponent.close();
          this._toastService.success(
            this._translateService.instant(
              'report_form_management-design_delete_success'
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

  handleActionSuccess() {
    this.loadData(this.reportFormCode);
  }

  //#endregion

  //#region Method

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  back() {
    this._router.navigate([`report-form-management`]);
  }

  //#endregion
}
