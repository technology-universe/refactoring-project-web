import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { MainService } from '@core/services/main/main.service';
import { EgovReportService } from '@core/services/report/egov.report.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { environment } from '@env/environment';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { LogComponent } from './logs/logs.component';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import '@app/core/extensions/string-extension';

@Component({
  selector: 'app-egov-report',
  templateUrl: './egov-report.component.html',
  styleUrls: ['./egov-report.component.scss'],
})
export class EgovReportComponent implements OnInit {
  //#region Binding

  @ViewChild(LogComponent) logTable: LogComponent;
  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  code: string = 'EgovObject';
  listObjFields: ObjectFieldModel[] = [];
  objFields: ObjectFieldModel[] = [];
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listReport: any[] = [];
  totalReport: number = 0;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search & sort
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  reportCode: string;
  listProvince: any = [];
  selectedProvince = environment.PROVINCE_CODE;

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private activatedRoute: ActivatedRoute,
    private basicService: BasicService,
    private mainService: MainService,
    private egovReportService: EgovReportService,
    private administrativeUnitService: AdministrativeUnitService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
    this._loadObjFields();
    this._loadProvince();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  handleChangeProvince($event) {
    this._loadObjFields();
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  handleActionSuccess($event) {
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  handleOpenCreateModal($event) {
    this.actionModal.open(
      this.code,
      this.objFields,
      null,
      'create',
      this.selectedProvince
    );
  }

  handleOpenDetailModal($event, data) {
    this.detailModal.open(this.objFields, data);
  }

  handleOpenUpdateModal($event, data) {
    this.actionModal.open(
      this.code,
      this.objFields,
      data,
      'update',
      this.selectedProvince
    );
  }

  handleOpenUpdateEgovObjectValuesModal($event, data) {
    this.reportCode = data.code;
    this.logTable.openUpdateModal(this.reportCode, this.selectedProvince);
  }

  handleOpenListEgovObjectValuesModal($event, data) {
    this.reportCode = data.code;
    this.logTable.reload(this.reportCode);
  }

  //#endregion

  //#region Remote

  private _loadProvince() {
    this.administrativeUnitService.getProvince('name', 'asc', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listProvince = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  private _loadData(
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string
  ) {
    this.egovReportService
      .getList(this.code, {
        sortOrder: sort,
        sortBy,
        searchKey,
        provinceCode: this.selectedProvince,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listReport = result.data;
            this.totalReport = this.listReport.length;
            this.changeUrl();
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  private _loadObjFields() {
    this.mainService.getListObjFields(this.code, '', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data.map((objField) => {
            if (objField.apiURL)
              objField.apiURL = objField.apiURL.replace(
                '{provinceCode}',
                this.selectedProvince
              );
            return objField;
          });
          this.listObjFields = result.data.filter(
            (item) => item?.[ObjectFieldShowType.List]
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //#endregion

  //#region Operator

  changeUrl() {
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  renderDisplayValue(objField, data) {
    const objFieldCode = objField?.code?.toLowerFirstLetter();
    const item = data?.[objFieldCode];
    const dataType = objField?.dataType;

    if (dataType?.toLowerCase() === 'objtype') {
      return item?.name;
    }

    return this.basicService.formatDisplayValue(dataType, item);
  }

  //#endregion
}
