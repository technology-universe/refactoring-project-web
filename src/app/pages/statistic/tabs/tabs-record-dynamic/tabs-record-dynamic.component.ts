import { Component, Input, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { listCri } from '../../shared/sharemodles/models';
import { StatisticTimeType } from '@app/shared/enums/statistic-time-type.enum';
import { StatisticDateTimeModel } from '../../shared/sharemodles/statistic-date-time.model';
import { DatePipe } from '@angular/common';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'tabs-record-dynamic',
  templateUrl: './tabs-record-dynamic.component.html',
  styleUrls: ['./tabs-record-dynamic.component.scss'],
})
export class TabsRecordDynamicComponent implements OnInit {
  //#region Input, Output

  @Input()
  get statistic(): any {
    return this._statistic;
  }
  set statistic(data: any) {
    if (data != null) {
      this._statistic = data;
      this.isShowSelectbox = false;

      if (data.criteriaCode) {
        this.isShowSelectbox = true;
        this.selectionCriterionCode = 'null';
      }

      this.url = this._reportService.checkDataCallApiRecord(data);
      this.objClassCode = data.objClassCode;
      this.objClassSubCode = '';
      this.subCode = '';
      if (data.objClassSubCode != null) {
        this.objClassSubCode = `/${data.objClassSubCode}`;
        this.subCode = data.objClassSubCode;
      }

      this.generateAdvancedFilter(data);
      this._getViewObjFields();
      this._getDataRecord();
    }
    this.dataTable = [];
    this.allDataTable = [];
    this.dataTableFilter = [];
    this.filterData = [];
    this.objectData = [];
    this.newData = [];
    this.show = false;
    this.listCriterion = [];
    this.page = 1;
    this.collectionSize = 0;
    this._extraItemSelected = undefined;
  }

  @Input()
  set itemSelected(itemSelected: any) {
    if (!itemSelected) return;

    const { extra } = itemSelected;
    if (!extra) return;

    this._extraItemSelected = extra;
    this.generateAdvancedFilter(this.statistic);
    this._getDataRecord();
  }

  @Input()
  get cri(): any {
    return this._crivalue;
  }
  set cri(criValue) {
    this._crivalue = criValue;
  }

  //#endregion

  //#region Const

  //#endregion

  //#region Variable

  private _statistic: any = null;
  private _crivalue: any = null;
  private _extraItemSelected: any = null;
  private _advancedFilter: any;

  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];
  objectData = [];

  show: boolean = false;

  page: number = 1;
  pageSize: number = 10;
  collectionSize = 0;

  objClassCode: string;
  objClassSubCode: string = '';
  url: string;
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  newData = [];

  objFields: LayerFieldsModel[];
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  searchKey: string = '';
  subCode: string;
  isShowSelectbox: boolean = false;
  listCriterion: listCri[];
  allValue = {
    code: '',
    value: '',
    name: 'Tất cả',
  };
  criterionUrl: string;
  selectionCriterionCode: string = 'null';
  nameCri: string;
  urlCri: string;
  // countRecord: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _reportService: ReportService,
    private _toastrService: ToastrService,
    private _authService: AuthService,
    private _translateService: TranslateService,
    private _datePipe: DatePipe,
    private _dynamicByAreaService: DynamicByAreaService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  public ngOnInit() {}

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this._getDataRecord();
  }

  handleModelChangeForm(event) {
    this.searchKey = event.search_string;
    this.page = 1;
    this._getDataRecord();
  }

  handleSelectTitleStatictis(event) {
    this.page = 1;

    this.selectionCriterionCode = event?.data?.code;
    const criterionCode = this.selectionCriterionCode;

    this.urlCri =
      criterionCode != 'null' ? `&${this.criterionUrl}=${criterionCode}` : '';

    this._getDataRecord();
  }

  handleExportExcel() {
    this._exportExcel();
  }

  //#endregion

  //#region Data

  private _getDataRecord() {
    if (!this.objClassCode) return;
    this.newData = [];
    this.objectData = [];
    this._dynamicByAreaService
      .getListPagingObject(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.objClassCode,
        this.objClassSubCode,
        '',
        this.searchKey,
        ModelType.Dynamic,
        this._advancedFilter
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.allDataTable = result.data.content;
            this.dataTableFilter = result.data.content;
            this.dataTable = this.allDataTable;
            this.collectionSize = result.data.totalElements;
            this._getViewObjFields();
            this.show = true;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          if (error.statusText && error.statusText == 'Unknown Error') {
            this._toastrService.error(
              this._translateService.instant('globle_system_error')
            );
          } else this._toastrService.error(error.statusText);
        }
      );
  }

  private _getViewObjFields() {
    this._dynamicByAreaService
      .getListViewObjectField(
        'seqNum',
        'asc',
        this.objClassCode,
        this.objClassSubCode,
        true,
        ModelType.Dynamic
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data as LayerFieldsModel[];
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

  private _exportExcel() {
    this._dynamicByAreaService
      .exportExcelByObjClassCode(
        this.objClassCode,
        this.objClassSubCode,
        this.searchKey,
        ModelType.Dynamic,
        this._advancedFilter
      )
      .subscribe(
        (res) => {
          Basic.exportExcel(res, this.objClassCode);
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  getTitleSelectTitleStatictis(selectionCriterionCode) {
    let title = 'statistic-select-criterion';

    if (!this.listCriterion || !this.listCriterion?.length) return title;

    if (selectionCriterionCode === '') {
      title = this.allValue.name;
    } else if (selectionCriterionCode !== 'null') {
      const result = this.listCriterion.find(
        (element) => element.code === selectionCriterionCode
      );
      title = result?.name;
    } else {
      title = this.listCriterion[0]?.name;
    }

    return title;
  }

  getDateTimeRangeByTimeType(
    timeType: StatisticTimeType,
    value: StatisticDateTimeModel
  ) {
    let startTime: Date, endTime: Date;
    const year = Number(value.year);
    const quarter = Number(value.quarter);
    const month = Number(value.month);
    const fromDate = value.fromDate;
    const toDate = value.toDate;
    switch (timeType) {
      case StatisticTimeType.Year:
        if (isNaN(year)) return;
        const startYear = year === 0 ? 1980 : year;
        const endYear = year === 0 ? new Date().getFullYear() : year;
        startTime = new Date(startYear, 0, 1, 0, 0, 0, 0);
        endTime = new Date(endYear, 12, 1, 0, 0, 0, -1);
        break;
      case StatisticTimeType.Quarter:
        if (isNaN(year) || isNaN(quarter)) return;
        const startQuarter = quarter === 0 ? 0 : (quarter - 1) * 3;
        const endQuarter = quarter === 0 ? 12 : quarter * 3;
        startTime = new Date(year, startQuarter, 1, 0, 0, 0, 0);
        endTime = new Date(year, endQuarter, 1, 0, 0, 0, -1);
        break;
      case StatisticTimeType.Month:
        if (isNaN(year) || isNaN(month)) return;
        const startMonth = month === 0 ? 0 : month - 1;
        const endMonth = month === 0 ? 12 : month;
        startTime = new Date(year, startMonth, 1, 0, 0, 0, 0);
        endTime = new Date(year, endMonth, 1, 0, 0, 0, -1);
        break;
      case StatisticTimeType.Date2Date:
        if (!fromDate || !toDate) return;
        startTime = new Date(fromDate);
        const tempEndTime = new Date(toDate);
        endTime = new Date(
          new Date(tempEndTime.setDate(tempEndTime.getDate() + 1)).setHours(
            0,
            0,
            0,
            -1
          )
        );
        break;
      default:
        return;
    }

    const dateFormat = 'yyyy-MM-ddTHH:mm:ss';
    const result =
      this._datePipe.transform(startTime, dateFormat) +
      ';' +
      this._datePipe.transform(endTime, dateFormat);
    return result;
  }

  generateAdvancedFilter(data) {
    const columnDate = data.ColumnDate;
    const districtCode = data.districtCode;
    const wardCode = data.wardCode;
    let advancedFilters = [];
    if (columnDate) {
      const dateTimeRange = this.getDateTimeRangeByTimeType(
        data.timeType,
        data
      );
      if (dateTimeRange)
        advancedFilters.push(columnDate + '__b__' + dateTimeRange);
    }
    if (districtCode) {
      advancedFilters.push('DistrictCode' + '__e__' + districtCode);
    }
    if (wardCode) {
      advancedFilters.push('WardCode' + '__e__' + wardCode);
    }
    if (this._extraItemSelected) {
      const key = this._extraItemSelected.criteriaCode;
      const value = this._extraItemSelected.criteriaExtraCode;
      advancedFilters.push(key + 'Code' + '__e__' + value);
    }
    this._advancedFilter = {
      advancedFilter: advancedFilters.join('__AND__'),
    };
  }
}
