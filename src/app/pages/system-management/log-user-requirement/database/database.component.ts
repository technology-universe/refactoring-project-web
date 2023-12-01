import { Component, OnInit, ViewChild } from '@angular/core';
import { LogService } from '../../shared/services/log.service';
import {
  DatabaseLogModel,
  SysUserLogModel,
} from '../../shared/models/log.model';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { SortModalComponent } from '../sort-modal/sort-modal.component';
import { DateLib } from '@core/lib/date';
import { BasicService } from '@core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@app/core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import '@app/core/extensions/string-extension';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'tabs-database',
  templateUrl: './database.component.html',
  styleUrls: ['./database.component.scss'],
})
export class DatabaseComponent implements OnInit {
  //#region Input, Output

  @ViewChild(SortModalComponent) _filterModal: SortModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  data: DatabaseLogModel[] = [];

  listObjField: ObjectFieldModel[] = [];
  showingSysUserLogs: SysUserLogModel[] = [];
  totalSystemLogs: number = 0;

  actionMethod: string[] = ['CREATE', 'DELETE', 'UPDATE'];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  //search advance
  searchTimeAdvMode: string[] = ['week', 'month', 'date2date'];
  filterMode: string = 'week';
  fromDate: string = DateLib.beforeToDate(7, 'YYYYMMDD');
  toDate: string = DateLib.afterToDate(1, 'YYYYMMDD');
  objClassCode: string = 'SysUserRequest';

  //#endregion

  //#region Constructor

  constructor(
    private _logService: LogService,
    private _toastrService: ToastrService,
    private _authService: AuthService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _mainService: MainService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
      this.fromDate = data.fromDate
        ? data.fromDate
        : DateLib.beforeToDate(7, 'YYYYMMDD');
      this.toDate = data.toDate
        ? data.toDate
        : DateLib.afterToDate(1, 'YYYYMMDD');
      this.filterMode = data.filter ? data.filter : 'week';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadObjField(this.objClassCode);

    this._loadData(
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.fromDate,
      this.toDate
    );
  }

  //#endregion

  //#region Event

  handleFinishTask($event, id: string) {
    if (!id) return;
    this._finishTask(id);
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData(
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.fromDate,
      this.toDate
    );
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData(
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.fromDate,
      this.toDate
    );
  }

  handleOpenFilterPopup($event) {
    this._filterModal.open(this.filterMode, this.fromDate, this.toDate);
  }

  handleSubmitFilter($event) {
    this.filterMode = $event.mode;
    this.fromDate = $event.fromDate;
    this.toDate = $event.toDate;
    this._filterModal.close();
    this.page = 1;
    this._loadData(
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.fromDate,
      this.toDate
    );
  }

  //#endregion

  //#region Data

  private _loadData(
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    fromDate: string,
    toDate: string
  ) {
    this._logService
      .getListPagingLogUserRequirements(
        page,
        sort,
        sortBy,
        searchKey,
        fromDate,
        toDate
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.showingSysUserLogs = data.content;
            this.totalSystemLogs = data.totalElements;
            this.changeUrl();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadObjField(objClassCode: string) {
    this._mainService.getListObjFields(objClassCode, '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data as ObjectFieldModel[];
          this.listObjField = this.listObjField.filter(
            (objField) =>
              objField?.componentUI && objField?.[ObjectFieldShowType.List]
          );
          this.changeUrl();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _finishTask(id: string) {
    this._logService.fishLogUserRequirementTask(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data as ListPagingModel;
          this.showingSysUserLogs = data.content;
          this.totalSystemLogs = data.totalElements;
          this.changeUrl();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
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
      filter: this.filterMode,
      fromDate: this.fromDate,
      toDate: this.toDate,
    });
  }

  formatDateTime(datetime: string) {
    return Basic.formatDateTime(datetime);
  }

  renderDisplayValue(objField, data) {
    const objFieldCode = objField.code.toLowerFirstLetter();
    const item = data?.[objFieldCode];
    const dataType = objField.dataType;

    if (objFieldCode === 'user') {
      return (item?.firstName ?? '') + ' ' + (item?.lastName ?? '');
    }

    if (dataType.toLowerCase() === 'objtype') {
      return item?.name;
    }

    return this._basicService.formatDisplayValue(dataType, item);
  }

  returnStatus(code: any, data: any) {
    const fieldCode = Basic.lowercaseFirstLetter(code);
    if (data[fieldCode]) {
      data['statusUI'] = JSON.parse(
        data?.[fieldCode]?.styleUI ?? data?.[fieldCode]?.StyleUI
      );
      return data['statusUI'];
    }
    return;
  }

  //#endregion
}
