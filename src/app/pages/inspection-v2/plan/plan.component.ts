import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import {
  ApiReturnModel,
  ListPagingModel,
  ChangeURLModel,
} from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PlanService } from '../shared/services/plan.service';
import { InspectionPlanModel } from '../shared/models/plan.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import '../../../core/extensions/string-extension';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-plan',
  templateUrl: './plan.component.html',
  styleUrls: ['./plan.component.scss'],
})
export class PlanComponent implements OnInit {
  //#region Input, Output

  @ViewChild('selectboxYearListId')
  _selectboxYearList: SelectboxWSearchComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  readonly PERMISSION_VIEW_TYPE: PermissionType = PermissionType.view;
  readonly PERMISSION_UPDATE_TYPE: PermissionType = PermissionType.update;
  readonly PERMISSION_CREATE_TYPE: PermissionType = PermissionType.create;
  readonly PERMISSION_DELETE_TYPE: PermissionType = PermissionType.delete;

  //#endregion

  //#region Variable

  code: string = 'InspectionPlanV2';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  hiddenObjFields: string[] = [
    'Id',
    'Files',
    'Inspections',
    'CreatedAt',
    'UpdatedAt',
    'Code'
  ];

  showingData: any[] = [];
  totalData: number = null;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'desc';
  sortBy: string = 'start';

  //delete modal
  title: string;
  subTitle: string;
  modalType: string;

  selectedYear: any = {};
  yearValue: string = '';
  yearsList: any[] = [];
  currentObjClass: ObjClassModel = new ObjClassModel();

  //#endregion

  //#region Constructor

  constructor(
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _translate: TranslateService,
    private _userPermService: UserPermissionService,
    private _basicService: BasicService,
    private _planService: PlanService,
    private _mainService: MainService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'start';
      this.yearValue = data.year ? data.year : '';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadYears();
    this._loadObjFields();
    this._loadObjClassData();
  }

  ngAfterViewInit(): void {
    let selectedYear = this.yearsList.filter(
      (item) => item.id === this.yearValue
    )[0];
    if (selectedYear) {
      this._selectboxYearList.selectedRow(selectedYear);
    }
  }

  //#endregion

  //#region Data

  private _loadObjClassData() {
    this._mainService
      .getObjClassByCodeAndSubCode(this.code, this.subCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjClass = result.data[0] as ObjClassModel;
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

  private _loadData(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    year: string
  ) {
    let extendUrl = '';
    this.isShowLoading = true;
    this._planService
      .getListPagingInspectionPlansV2(
        page,
        pageSize,
        sort,
        sortBy,
        searchKey,
        year,
        extendUrl
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.changeUrl();
            let data = result.data as ListPagingModel;
            this.totalData = data.totalElements;
            this.showingData = data.content;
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

  private _loadObjFields() {
    this._mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this.objFields = this.objFields.filter(
            (objField) => !this.hiddenObjFields.includes(objField.code)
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

  private _loadYears() {
    this.yearsList = this._basicService.getYearsList(true);
  }

  private _submitDelete(id) {
    this._planService.deleteInspectionPlanV2(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translate.instant('inspection-plan-delete_success')
          );
          this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey,
            this.yearValue
          );
          this._deleteModal.close();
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

  private _exportExcel(queryParams) {
    this._planService.exportExcelPlanV2(queryParams).subscribe(
      (rs) => {
        const title = 'InspectionPlanV2';
        const date = new Date().getTime();
        const fileName = 'ExportData_' + title + '_' + date + '.xlsx';
        saveAs(rs, fileName);
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData(
      this.page,
      this.pageSize,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.yearValue
    );
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData(
      this.page,
      this.pageSize,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.yearValue
    );
  }

  handleExportExcel() {
    const queryParams = {
      year: this.yearValue,
    };
    this._exportExcel(queryParams);
  }

  handleGoToListPage(data: InspectionPlanModel) {
    this._routerService.navigate([`inspection-v2/plan/list`, data.code], {
      queryParams: {},
    });
  }

  handleGoToCreatePage() {
    this._routerService.navigate([`inspection-v2/plan/create`], {});
  }

  handleGoToDetailPage(data: InspectionPlanModel) {
    this._routerService.navigate([`inspection-v2/plan/detail`, data.id], {
      queryParams: {},
    });
  }

  handleGoToEditPage(data: InspectionPlanModel) {
    this._routerService.navigate([`inspection-v2/plan/update`, data.id], {
      queryParams: {},
    });
  }

  handleOpenDeleteModal(data: InspectionPlanModel) {
    this.title = 'inspection-plan-delete_title';
    this.subTitle = 'inspection-plan-delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(data.id);
  }

  handleSubmitDelete($event) {
    const id = $event;
    if (!id) return;
    this._submitDelete(id);
  }

  handleSelectField($event) {
    this._loadData(
      this.page,
      this.pageSize,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.yearValue
    );
  }

  handleChangeYear($event) {
    this.selectedYear = $event.data;
    this.yearValue = this.selectedYear.id;
    this._loadData(
      this.page,
      this.pageSize,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.yearValue
    );
  }

  //#endregion

  //#region Method

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [
      {
        key: 'page',
        value: this.page,
      },
      {
        key: 'sort',
        value: this.sort,
      },
      {
        key: 'sortBy',
        value: this.sortBy,
      },
      {
        key: 'searchKey',
        value: this.searchKey,
      },
      {
        key: 'year',
        value: this.yearValue ? this.yearValue : '',
      },
    ] as ChangeURLModel[];
    this._basicService.replaceUrlParamsV2(currentUrl, data);
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  renderDisplayValue(date: string, type: string) {
    if (['DateTime', 'Date', 'Time'].includes(type)) {
      return Basic.formatDateTime(date);
    }
    if (type === 'Year') {
      return date?.['name'];
    }
    return date;
  }

  //#endregion
}
