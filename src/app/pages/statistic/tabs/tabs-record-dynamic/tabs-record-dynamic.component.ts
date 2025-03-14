import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { listCri } from '../../shared/sharemodles/models';
import { Basic } from '@app/core/lib/basic';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { NgbDropdown } from '@ng-bootstrap/ng-bootstrap';
import { ObjectFieldModel } from '@app/shared/models/main.model';

@Component({
  selector: 'tabs-record-dynamic',
  templateUrl: './tabs-record-dynamic.component.html',
  styleUrls: ['./tabs-record-dynamic.component.scss'],
  providers: [NgbDropdown],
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
      this._statistic['timeFieldCode'] = data.ColumnDate;
      this._statistic['districtCode'] =
        this._statistic?.['districtCode'] === 'all'
          ? null
          : this._statistic?.['districtCode'];
      this._statistic['wardCode'] =
        this._statistic?.['wardCode'] === 'all'
          ? null
          : this._statistic?.['wardCode'];
      this.isShowSelectbox = false;

      if (data.criteriaCode) {
        this.isShowSelectbox = true;
        this.selectionCriterionCode = 'null';
      }

      this.url = this.reported.checkDataCallApiRecord(data);
      this.objClassCode = data.objClassCode;
      this.objClassSubCode = '';
      this.subCode = '';
      if (data.objClassSubCode != null) {
        this.objClassSubCode = `/${data.objClassSubCode}`;
        this.subCode = data.objClassSubCode;
      }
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
    // if (data == null) {
    //   this.dataTable = [];
    //   this.allDataTable = [];
    //   this.dataTableFilter = [];
    //   this.filterData = [];
    //   this.objectData = [];
    //   this.newData = [];
    //   this.show = false;
    //   this.listCriterion = [];
    //   this.page = 1;
    //   this.collectionSize = 0;
    // }
  }

  @Input()
  set itemSelected(itemSelected: any) {
    if (!itemSelected) return;

    const { extra } = itemSelected;
    if (!extra) return;

    this._extraItemSelected = extra;
    this._extraItemSelected['timeFieldCode'] = extra.ColumnDate;
    if (extra.criteriaCode) {
      this._extraItemSelected[extra.criteriaCode + 'Code'] =
        extra.criteriaExtraCode;
    }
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

  objFields: ObjectFieldModel[];
  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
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
    private reported: ReportService,
    private layerListService: LayerListService,
    public toast: ToastrService,
    public basicService: BasicService,
    public authService: AuthService,
    public translate: TranslateService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  public ngOnInit() {}

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes.statistic.currentValue) {
      this.url = this.reported.checkDataCallApiRecord(this._statistic);
      this.urlCri = '';
      const criValue = this._crivalue;
      const extra = this._extraItemSelected;

      if (criValue != null) {
        this.isShowSelectbox = true;
        this.nameCri = criValue.name;
        if (criValue.code.toLowerCase() == 'status') {
          this.criterionUrl = criValue.code + 'codes';
        } else {
          this.criterionUrl = criValue.code + 'code';
        }
        this.listCriterion = criValue.values;
      }

      this.selectionCriterionCode = this.allValue.value;

      if (extra) {
        this.url = this.reported.checkDataCallApiRecord(extra);

        const extraCode = this.listCriterion?.find(
          (element) => element.code === extra?.criteriaExtraCode
        );
        this.selectionCriterionCode =
          extraCode?.code || this.selectionCriterionCode;
      }

      if (this.criterionUrl == 'Cascode') {
        this.criterionUrl = 'CAS';
      }
      this.urlCri =
        this.selectionCriterionCode && this.criterionUrl
          ? `&${this.criterionUrl}=${this.selectionCriterionCode}`
          : '';
      this.getDataRecord(this.urlCri);
    }
  }

  //#endregion

  //#region Event

  // NOTE: fix config when merge "dev_hung" to "dev"
  changePage($event) {
    // this.collectionSize = this.dataTableFilter.length;
    // this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
    //   .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
    this.page = $event as number;
    this.getDataRecord(this.urlCri);
  }

  onModelChangeForm(event) {
    // let a = event;
    // let sear = a.trim().toLowerCase();
    // if (a == '') {
    //   this.dataTableFilter = this.newData;
    // }
    // else {
    //   this.filterData = this.newData.filter(x => {
    //     let row = x;
    //     for (let key of this.objectData) {
    //       let cell = row[key];
    //       if (cell != null) {
    //         let cell = row[key].toString().toLowerCase()
    //         if (cell.includes(sear)) {
    //           return row
    //         }
    //       }
    //     }
    //   });
    //   this.dataTableFilter = this.filterData;
    // }
    this.searchKey = event.search_string;
    this.changePage(1);
  }

  onChangeCriterion(e) {
    this.selectionCriterionCode = e.target.value;
    this.page = 1;
    this.urlCri =
      this.selectionCriterionCode != 'null'
        ? `&${this.criterionUrl}=${this.selectionCriterionCode}`
        : '';
    this.getDataRecord(this.urlCri);
  }

  onSelectTitleStatictis(event) {
    this.page = 1;

    this.selectionCriterionCode = event?.data?.code;
    const criterionCode = this.selectionCriterionCode;
    if (this._extraItemSelected?.criteriaCode)
      this._extraItemSelected[this._extraItemSelected.criteriaCode + 'Code'] =
        this.selectionCriterionCode;
    if (this._statistic?.criteriaCode)
      this._statistic[this._statistic.criteriaCode + 'Code'] =
        this.selectionCriterionCode;

    this.urlCri =
      criterionCode != 'null' ? `&${this.criterionUrl}=${criterionCode}` : '';

    this.getDataRecord(this.urlCri);
  }

  //#endregion

  //#region Data

  getDataRecord(criUrl) {
    if (!this.objClassCode) return;
    this.newData = [];
    this.objectData = [];
    // this.reported.getDataTable(this.objClassCode, this.objClassSubCode, "code", "asc", "", this.url, criUrl).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.countRecord = result.data.length.toString();
    //   }
    // });
    const queryParams = { ...this._statistic, ...this._extraItemSelected };
    if (queryParams.objClassCode) delete queryParams.objClassCode;
    if (queryParams.objClassSubCode) delete queryParams.objClassSubCode;
    this._dynamicByAreaService
      .getListPagingObject(
        this.page,
        this.pageSize,
        'code',
        'asc',
        this.objClassCode,
        this.objClassSubCode,
        '',
        this.searchKey,
        ModelType.Dynamic,
        queryParams
      )
      // this.reported.getDataTableListPaging(this.objClassCode, this.objClassSubCode, this.page, this.pageSize, "code", "asc", this.searchKey, this.url, criUrl)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.allDataTable = result.data.content;
            this.dataTableFilter = result.data.content;
            this.dataTable = this.allDataTable;
            this.collectionSize = result.data.totalElements;
            this.getLayerFields(this.objClassCode, this.subCode);
            this.show = true;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          if (error.statusText && error.statusText == 'Unknown Error') {
            this.toast.error(this.translate.instant('globle_system_error'));
          } else this.toast.error(error.statusText);
        }
      );
  }

  getLayerFields(layerCode, layerSubCode) {
    this.layerListService.getLayerFields(layerCode, layerSubCode);
    this._dynamicByAreaService
      .getListViewObjectField(
        'seqNum',
        'asc',
        layerCode,
        layerSubCode,
        true,
        ModelType.Dynamic
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data as ObjectFieldModel[];
            // this.getData();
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

  getData() {
    this.objectData = [];
    if (this.allDataTable.length > 0) {
      // const valueToRemove = ["shape", "objectId", "status", "id"];
      const valueToRemove = [];
      const dateFormat = [
        'statusUpdAt',
        'updatedAt',
        'createdAt',
        'certExpDate',
        'certIssuedDate',
        'certExpDate',
        'certIssuedDate',
        'time',
        'endingDate',
        'startingDate',
        'startingDate',
        'year',
      ];
      for (let a = 0; a < valueToRemove.length; a++) {
        this.objFields = this.objFields.filter(
          (item) => item.code.toLowerCase() !== valueToRemove[a].toLowerCase()
        );
      }
      this.objFields.forEach((item) => {
        const newItem = { ...item };
        newItem.code = Basic.lowercaseFirstLetter(newItem.code);

        if (
          this.objClassCode === 'CleanerProdEnt' &&
          newItem.code?.toLowerCase() === 'evaluationtype'
        )
          return;

        this.objectData.push(newItem);

        if (
          this.objClassCode === 'CleanerProdEnt' &&
          newItem.code?.toLowerCase() === 'time'
        ) {
          // evaluationOverall
          this.objectData.push({
            code: 'evaluationOverall',
            name: 'Đánh giá tổng thể',
            nameEn: 'Evaluation Overall',
          });

          // evaluationQuick
          this.objectData.push({
            code: 'evaluationQuick',
            name: 'Đánh giá nhanh',
            nameEn: 'Evaluation Quick',
          });
        }
      });

      for (let i = 0; i < this.allDataTable.length; i++) {
        let objectData = Object.keys(this.allDataTable[i]);
        let _dataDetail = {};
        for (let key of objectData) {
          let b = this.objFields.filter(
            (item) => item.code.toLowerCase() == key.toLowerCase()
          );
          const obj = this.allDataTable[i][key]; // { type: string, data: any}
          let a = dateFormat.filter((item) => item == key);
          if (a.length > 0) {
            this.allDataTable[i][key] = this.FormatDateToDDMMYYY(
              this.allDataTable[i][key]
            );
          }
          if (obj instanceof Object) {
            if (obj?.code !== 'OVERALL' && obj?.code !== 'QUICK') {
              let valueTable = obj.name
                ? obj.name
                : { type: 'array', data: obj };
              this.allDataTable[i][key] = valueTable;
            } else {
              let valueTable = obj.total?.toString();
              this.allDataTable[i][key] = valueTable;
            }
          }
          if (b.length == 0) {
            _dataDetail[key] = this.allDataTable[i][key];
          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this.allDataTable[i][key];
          }
        }

        this.newData.push(_dataDetail);
      }
      this.dataTableFilter = this.newData;
    }
    // this.changePage();
  }

  //#endregion

  //#region Method

  FormatDateToDDMMYYY(date) {
    if (!date) return 'Không có thông tin';

    let newDate = '';
    let checkDate = / /.test(date);
    if (checkDate) {
      let spliTime = date.split(' ');
      let dateArrays = spliTime[0].split('-');
      newDate = dateArrays.join('-');
    } else {
      let dateArrays = date.split('-');
      newDate = dateArrays.join('-');
    }
    return newDate;
  }

  SavePDF() {
    this.reported.generatePdf('exportTable');
  }

  saveExcel() {
    // this.reported
    //   .getDataExcel(
    //     this.objClassCode,
    //     this.objClassSubCode,
    //     'code',
    //     'asc',
    //     '',
    //     this.url,
    //     this.urlCri
    //   )
    const queryParams = { ...this._statistic, ...this._extraItemSelected };
    if (queryParams.objClassCode) delete queryParams.objClassCode;
    if (queryParams.objClassSubCode) delete queryParams.objClassSubCode;
    if (this.searchKey) queryParams.searchKey = this.searchKey;
    this._dynamicByAreaService
      .exportExcelByObjClassCode(
        this.objClassCode,
        this.objClassSubCode,
        this.searchKey,
        ModelType.Dynamic,
        queryParams
      )
      .subscribe(
        (res) => {
          Basic.exportExcel(res, this.objClassCode);
          // var file = new File([res], 'excel.xlsx', { type: res.type });
          // const url = window.URL.createObjectURL(file);

          // var link = document.createElement('a');
          // link.href = url;
          // link.download = this.objClassCode;

          // link.dispatchEvent(
          //   new MouseEvent('click', {
          //     bubbles: true,
          //     cancelable: true,
          //     view: window,
          //   })
          // );

          // setTimeout(() => {
          //   window.URL.revokeObjectURL(url);
          //   link.remove();
          // }, 100);
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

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

  //#endregion

  // //#region Input, Output

  // @Input()
  // get statistic(): any {
  //   return this._statistic;
  // }
  // set statistic(data: any) {
  //   if (data != null) {
  //     this._statistic = data;
  //     this.isShowSelectbox = false;

  //     if (data.criteriaCode) {
  //       this.isShowSelectbox = true;
  //       this.selectionCriterionCode = 'null';
  //     }

  //     this.url = this._reportService.checkDataCallApiRecord(data);
  //     this.objClassCode = data.objClassCode;
  //     this.objClassSubCode = '';
  //     this.subCode = '';
  //     if (data.objClassSubCode != null) {
  //       this.objClassSubCode = `/${data.objClassSubCode}`;
  //       this.subCode = data.objClassSubCode;
  //     }

  //     this.generateAdvancedFilter(data);
  //     this._getViewObjFields();
  //     this._getDataRecord();
  //   }
  //   this.dataTable = [];
  //   this.allDataTable = [];
  //   this.dataTableFilter = [];
  //   this.filterData = [];
  //   this.objectData = [];
  //   this.newData = [];
  //   this.show = false;
  //   this.listCriterion = [];
  //   this.page = 1;
  //   this.collectionSize = 0;
  //   this._extraItemSelected = undefined;
  // }

  // @Input()
  // set itemSelected(itemSelected: any) {
  //   if (!itemSelected) return;

  //   const { extra } = itemSelected;
  //   if (!extra) return;

  //   this._extraItemSelected = extra;
  //   this.generateAdvancedFilter(this.statistic);
  //   this._getDataRecord();
  // }

  // @Input()
  // get cri(): any {
  //   return this._crivalue;
  // }
  // set cri(criValue) {
  //   this._crivalue = criValue;
  // }

  // //#endregion

  // //#region Const

  // //#endregion

  // //#region Variable

  // private _statistic: any = null;
  // private _crivalue: any = null;
  // private _extraItemSelected: any = null;
  // private _advancedFilter: any;

  // dataTable = [];
  // allDataTable = [];
  // dataTableFilter = [];
  // filterData = [];
  // objectData = [];

  // show: boolean = false;

  // page: number = 1;
  // pageSize: number = 10;
  // collectionSize = 0;

  // objClassCode: string;
  // objClassSubCode: string = '';
  // url: string;
  // sort: string = 'desc';
  // sortBy: string = 'createdAt';

  // newData = [];

  // objFields: LayerFieldsModel[];
  // scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  // searchKey: string = '';
  // subCode: string;
  // isShowSelectbox: boolean = false;
  // listCriterion: listCri[];
  // allValue = {
  //   code: '',
  //   value: '',
  //   name: 'Tất cả',
  // };
  // criterionUrl: string;
  // selectionCriterionCode: string = 'null';
  // nameCri: string;
  // urlCri: string;
  // // countRecord: string = '';

  // //#endregion

  // //#region Constructor

  // constructor(
  //   private _reportService: ReportService,
  //   private _toastrService: ToastrService,
  //   private _authService: AuthService,
  //   private _translateService: TranslateService,
  //   private _datePipe: DatePipe,
  //   private _dynamicByAreaService: DynamicByAreaService
  // ) {}

  // //#endregion

  // //#region Lifecycle Hook

  // public ngOnInit() {}

  // //#endregion

  // //#region Event

  // handleChangePage($event) {
  //   this.page = $event as number;
  //   this._getDataRecord();
  // }

  // handleModelChangeForm(event) {
  //   this.searchKey = event.search_string;
  //   this.page = 1;
  //   this._getDataRecord();
  // }

  // handleSelectTitleStatictis(event) {
  //   this.page = 1;

  //   this.selectionCriterionCode = event?.data?.code;
  //   const criterionCode = this.selectionCriterionCode;

  //   this.urlCri =
  //     criterionCode != 'null' ? `&${this.criterionUrl}=${criterionCode}` : '';

  //   this._getDataRecord();
  // }

  // handleExportExcel() {
  //   this._exportExcel();
  // }

  // //#endregion

  // //#region Data

  // private _getDataRecord() {
  //   if (!this.objClassCode) return;
  //   this.newData = [];
  //   this.objectData = [];
  //   this._dynamicByAreaService
  //     .getListPagingObject(
  //       this.page,
  //       this.pageSize,
  //       this.sortBy,
  //       this.sort,
  //       this.objClassCode,
  //       this.objClassSubCode,
  //       '',
  //       this.searchKey,
  //       ModelType.Dynamic,
  //       this._advancedFilter
  //     )
  //     .subscribe(
  //       (rs) => {
  //         let result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           this.allDataTable = result.data.content;
  //           this.dataTableFilter = result.data.content;
  //           this.dataTable = this.allDataTable;
  //           this.collectionSize = result.data.totalElements;
  //           this._getViewObjFields();
  //           this.show = true;
  //         } else {
  //           if (!this._authService.checkInvalidResponse(result))
  //             this._toastrService.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         if (error.statusText && error.statusText == 'Unknown Error') {
  //           this._toastrService.error(
  //             this._translateService.instant('globle_system_error')
  //           );
  //         } else this._toastrService.error(error.statusText);
  //       }
  //     );
  // }

  // private _getViewObjFields() {
  //   this._dynamicByAreaService
  //     .getListViewObjectField(
  //       'seqNum',
  //       'asc',
  //       this.objClassCode,
  //       this.objClassSubCode,
  //       true,
  //       ModelType.Dynamic
  //     )
  //     .subscribe(
  //       (rs) => {
  //         let result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           this.objFields = result.data as LayerFieldsModel[];
  //         } else {
  //           if (!this._authService.checkInvalidResponse(result))
  //             this._toastrService.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         this._toastrService.error(error.message);
  //       }
  //     );
  // }

  // private _exportExcel() {
  //   this._dynamicByAreaService
  //     .exportExcelByObjClassCode(
  //       this.objClassCode,
  //       this.objClassSubCode,
  //       this.searchKey,
  //       ModelType.Dynamic,
  //       this._advancedFilter
  //     )
  //     .subscribe(
  //       (res) => {
  //         Basic.exportExcel(res, this.objClassCode);
  //       },
  //       (error) => {
  //         this._toastrService.error(error.message);
  //       }
  //     );
  // }

  // //#endregion

  // //#region Method

  // getTitleSelectTitleStatictis(selectionCriterionCode) {
  //   let title = 'statistic-select-criterion';

  //   if (!this.listCriterion || !this.listCriterion?.length) return title;

  //   if (selectionCriterionCode === '') {
  //     title = this.allValue.name;
  //   } else if (selectionCriterionCode !== 'null') {
  //     const result = this.listCriterion.find(
  //       (element) => element.code === selectionCriterionCode
  //     );
  //     title = result?.name;
  //   } else {
  //     title = this.listCriterion[0]?.name;
  //   }

  //   return title;
  // }

  // getDateTimeRangeByTimeType(
  //   timeType: StatisticTimeType,
  //   value: StatisticDateTimeModel
  // ) {
  //   let startTime: Date, endTime: Date;
  //   const year = Number(value.year);
  //   const quarter = Number(value.quarter);
  //   const month = Number(value.month);
  //   const fromDate = value.fromDate;
  //   const toDate = value.toDate;
  //   switch (timeType) {
  //     case StatisticTimeType.Year:
  //       if (isNaN(year)) return;
  //       const startYear = year === 0 ? 1980 : year;
  //       const endYear = year === 0 ? new Date().getFullYear() : year;
  //       startTime = new Date(startYear, 0, 1, 0, 0, 0, 0);
  //       endTime = new Date(endYear, 12, 1, 0, 0, 0, -1);
  //       break;
  //     case StatisticTimeType.Quarter:
  //       if (isNaN(year) || isNaN(quarter)) return;
  //       const startQuarter = quarter === 0 ? 0 : (quarter - 1) * 3;
  //       const endQuarter = quarter === 0 ? 12 : quarter * 3;
  //       startTime = new Date(year, startQuarter, 1, 0, 0, 0, 0);
  //       endTime = new Date(year, endQuarter, 1, 0, 0, 0, -1);
  //       break;
  //     case StatisticTimeType.Month:
  //       if (isNaN(year) || isNaN(month)) return;
  //       const startMonth = month === 0 ? 0 : month - 1;
  //       const endMonth = month === 0 ? 12 : month;
  //       startTime = new Date(year, startMonth, 1, 0, 0, 0, 0);
  //       endTime = new Date(year, endMonth, 1, 0, 0, 0, -1);
  //       break;
  //     case StatisticTimeType.Date2Date:
  //       if (!fromDate || !toDate) return;
  //       startTime = new Date(fromDate);
  //       const tempEndTime = new Date(toDate);
  //       endTime = new Date(
  //         new Date(tempEndTime.setDate(tempEndTime.getDate() + 1)).setHours(
  //           0,
  //           0,
  //           0,
  //           -1
  //         )
  //       );
  //       break;
  //     default:
  //       return;
  //   }

  //   const dateFormat = 'yyyy-MM-ddTHH:mm:ss';
  //   const result =
  //     this._datePipe.transform(startTime, dateFormat) +
  //     ';' +
  //     this._datePipe.transform(endTime, dateFormat);
  //   return result;
  // }

  // generateAdvancedFilter(data) {
  //   const columnDate = data.ColumnDate;
  //   const districtCode = data.districtCode;
  //   const wardCode = data.wardCode;
  //   let advancedFilters = [];
  //   if (columnDate) {
  //     const dateTimeRange = this.getDateTimeRangeByTimeType(
  //       data.timeType,
  //       data
  //     );
  //     if (dateTimeRange)
  //       advancedFilters.push(columnDate + '__b__' + dateTimeRange);
  //   }
  //   if (districtCode) {
  //     advancedFilters.push('DistrictCode' + '__e__' + districtCode);
  //   }
  //   if (wardCode) {
  //     advancedFilters.push('WardCode' + '__e__' + wardCode);
  //   }
  //   if (this._extraItemSelected) {
  //     const key = this._extraItemSelected.criteriaCode;
  //     const value = this._extraItemSelected.criteriaExtraCode;
  //     advancedFilters.push(key + 'Code' + '__e__' + value);
  //   }
  //   this._advancedFilter = {
  //     advancedFilter: advancedFilters.join('__AND__'),
  //   };
  // }
  // //#endregion
}
