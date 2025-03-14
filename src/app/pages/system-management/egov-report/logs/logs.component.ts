import { Component, Input, OnInit, ViewChild } from '@angular/core';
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
import { DetailComponent } from '../detail/detail.component';
import { CreateValueComponent } from '../create-value/create-value.component';

@Component({
  selector: 'app-logs',
  templateUrl: './logs.component.html',
  styleUrls: ['./logs.component.scss'],
})
export class LogComponent implements OnInit {
  //#region Binding

  @ViewChild(CreateValueComponent) actionModal: CreateValueComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable
  code: string = 'EgovObjectValues';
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
  provinceCode: string;

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private basicService: BasicService,
    private mainService: MainService,
    private egovReportService: EgovReportService
  ) {}

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
    this._loadObjFields();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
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
      this.reportCode,
      this.provinceCode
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
      this.reportCode,
      this.provinceCode
    );
  }

  //#endregion

  //#region Remote

  private _loadData(
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string
  ) {
    if (!this.reportCode) return;
    this.egovReportService
      .getListValue({
        code: this.reportCode,
        sortOrder: sort,
        sortBy,
        searchKey,
        provinceCode: environment.PROVINCE_CODE,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listReport = result.data;
            this.totalReport = this.listReport.length;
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
          this.objFields = result.data;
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

  openUpdateModal(reportCode, provinceCode) {
    this.reportCode = reportCode;
    this.provinceCode = provinceCode;
    this.actionModal.open(
      this.code,
      this.objFields,
      null,
      'create',
      this.reportCode,
      this.provinceCode
    );
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  renderDisplayValue(objField, data) {
    const objFieldCode = objField.code.toLowerFirstLetter();
    const item = data?.[objFieldCode];
    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return item?.name;
    }

    return this.basicService.formatDisplayValue(dataType, item);
  }

  reload(reportCode: string) {
    this.reportCode = reportCode;
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  //#endregion
}
