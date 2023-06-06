import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../../shared/services/report.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { listCri } from '../../../shared/sharemodles/models';
import { Basic } from '@app/core/lib/basic';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';

@Component({
  selector: 'stats-tabs-record',
  templateUrl: './tabs-record.component.html',
  styleUrls: ['./tabs-record.component.scss']
})

export class TabsRecordComponent implements OnInit {
  @ViewChild('inspectionType') _selectboxInspectionType: SelectboxWSearchComponent
  //#region Input, Output

  @Input()
  get statistic(): any { return this._statistic; }
  set statistic(data: any) {
    if (data != null) {
      this._statistic = data;      
      this.isShowSelectbox = false;

      if (data.criteriaCode) {
        this.isShowSelectbox = true;
        this.selectionCriterionCode = 0;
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
  }

  @Input()
  get cri(): any { return this._crivalue }
  set cri(criValue) {
    this._crivalue = criValue;
  }

  @Input() inspectionTypeList: any[] = [];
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
  sort: string = "desc";
  sortBy: string = "createdAt";

  newData = [];

  layerFields: LayerFieldsModel[];
  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  searchKey: string = '';
  subCode: string;
  isShowSelectbox: boolean = false
  listCriterion: listCri[];
  criterionUrl: string;
  selectionCriterionCode: number = 0;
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
  ) {

  }

  //#endregion

  //#region Lifecycle Hook

  public ngOnInit() {}

  ngAfterViewInit(): void {
    // let itemSelected = this.inspectionTypeList.filter((item) => item.code === this.selectionCriterionCode)[0];
    // this._selectboxInspectionType.selectedRow(itemSelected);

  }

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
        }
        else {
          this.criterionUrl = criValue.code + 'code';
        }
        this.listCriterion = [...this.inspectionTypeList]; // criValue.values;
      }

      if (extra) {
        this.url = this.reported.checkDataCallApiRecord(extra);
        const extraCode = this.listCriterion.find(element => element.code.toString() === extra?.inspectionTypeCode);
        this.selectionCriterionCode = extraCode?.code || changes.statistic.currentValue.inspectionType;
      } else {
        this.selectionCriterionCode = changes.statistic.currentValue.inspectionType;
      }
      this.getDataRecord(this.urlCri);
      // this.urlCri = this.selectionCriterionCode && this.criterionUrl ? `&${this.criterionUrl}=${this.selectionCriterionCode}` : "";
      // this.getDataRecord(this.urlCri);
    }
  }

  //#endregion

  //#region Event

  formatToDate(dateTime: string) {
    const [date, time] = dateTime.split(' ');
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }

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

  // onChangeCriterion(e) {
  //   this.selectionCriterionCode = e.target.value
  //   this.page = 1;
  //   this.urlCri = this.selectionCriterionCode != 'null' ? `&${this.criterionUrl}=${this.selectionCriterionCode}` : "";
  //   this.getDataRecord(this.urlCri);
  // }

  onSelectTitleStatictis(event) {
    this.page = 1;
    this.selectionCriterionCode = event?.data?.code;
    // const criterionCode = this.selectionCriterionCode
    // this.urlCri = criterionCode != 'null' ? `&${this.criterionUrl}=${criterionCode}` : "";
    this.getDataRecord(this.urlCri);
  }

  //#endregion

  //#region Data

  getDataRecord(criUrl) {
    // if (!this.objClassCode) return;
    this.newData = [];
    this.objectData = [];
    // this.reported.getDataTable(this.objClassCode, this.objClassSubCode, "code", "asc", "", this.url, criUrl).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.countRecord = result.data.length.toString();
    //   }
    // });
    
    let extendUrl = (this.objClassCode === "all") ? `` : `&fieldsCode=${this.objClassCode}`;
    extendUrl += `&statisticType=${this.statistic.statisticType}`;
    this.reported.getDataTableInspectionListPaging(this.selectionCriterionCode.toString(), this.page, this.pageSize, "code", "asc", this.searchKey, this.url, extendUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.allDataTable = result.data.content;
        this.dataTableFilter = result.data.content;
        this.dataTable = this.allDataTable;
        this.collectionSize = result.data.totalElements;
        // Transform data
        for (let item of this.dataTable) {
          item.count = item.count.toString();
        }
        
        // this.getLayerFields(this.objClassCode, this.subCode);
        this.show = true;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      if (error.statusText && error.statusText == "Unknown Error") {
        this.toast.error(this.translate.instant("globle_system_error"))
      }
      else this.toast.error(error.statusText);
    });
  }

  // getLayerFields(layerCode, layerSubCode) {
  //   this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       this.layerFields = result.data as LayerFieldsModel[];
  //       this.getData()
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.toast.error(error.message);
  //   })
  // }

  // getData() {
  //   this.objectData = [];
  //   if (this.allDataTable.length > 0) {
  //     const valueToRemove = ["shape", "objectId", "status", "id"];
  //     const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate", "time", "endingDate", "startingDate", "startingDate", "year"]
  //     for (let a = 0; a < valueToRemove.length; a++) {
  //       this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
  //     }
  //     this.layerFields.forEach(item => {
  //       const newItem = { ...item };
  //       newItem.code = Basic.lowercaseFirstLetter(newItem.code);

  //       if (this.objClassCode === 'CleanerProdEnt' && newItem.code?.toLowerCase() === 'evaluationtype') return;

  //       this.objectData.push(newItem);

  //       if (this.objClassCode === 'CleanerProdEnt' && newItem.code?.toLowerCase() === 'time') {
  //         // evaluationOverall
  //         this.objectData.push({
  //           code: 'evaluationOverall',
  //           name: 'Đánh giá tổng thể',
  //           nameEn: 'Evaluation Overall',
  //         });

  //         // evaluationQuick
  //         this.objectData.push({
  //           code: 'evaluationQuick',
  //           name: 'Đánh giá nhanh',
  //           nameEn: 'Evaluation Quick',
  //         });
  //       }
  //     });

  //     for (let i = 0; i < this.allDataTable.length; i++) {
  //       let objectData = Object.keys(this.allDataTable[i]);
  //       let _dataDetail = {}
  //       for (let key of objectData) {
  //         let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
  //         const obj = this.allDataTable[i][key]; // { type: string, data: any}
  //         let a = dateFormat.filter(item => item == key)
  //         if (a.length > 0) {
  //           this.allDataTable[i][key] = this.FormatDateToDDMMYYY(this.allDataTable[i][key])
  //         }
  //         if (obj instanceof Object) {
  //           if (obj?.code !== 'OVERALL' && obj?.code !== 'QUICK') {
  //             let valueTable = (obj.name) ? obj.name : { type: "array", data: obj };
  //             this.allDataTable[i][key] = valueTable;
  //           } else {
  //             let valueTable = obj.total?.toString();
  //             this.allDataTable[i][key] = valueTable;
  //           }
  //         }
  //         if (b.length == 0) {
  //           _dataDetail[key] = this.allDataTable[i][key];
  //         }
  //         if (b.length > 0) {
  //           _dataDetail[b[0].name] = this.allDataTable[i][key];
  //         }
  //       }

  //       this.newData.push(_dataDetail);
  //     }
  //     this.dataTableFilter = this.newData;
  //   }
  //   // this.changePage();
  // }

  //#endregion

  //#region Method

  // FormatDateToDDMMYYY(date) {
  //   let newDate = "";
  //   let checkDate = / /.test(date);
  //   if (date == undefined) return newDate = 'Không có thông tin'

  //   if (checkDate) {
  //     let spliTime = date.split(" ");
  //     let dateArrays = spliTime[0].split("-");
  //     newDate = dateArrays.join("-");
  //   }
  //   else {
  //     let dateArrays = date.split("-");
  //     newDate = dateArrays.join("-");
  //   }
  //   return newDate
  // }

  // SavePDF() {
  //   this.reported.generatePdf("exportTable");
  // }

  // saveExcel() {
  //   this.reported.getDataExcel(this.objClassCode, this.objClassSubCode, "code", "asc", "", this.url, this.urlCri).subscribe(res => {
  //     var file = new File([res], 'excel.xlsx', { type: res.type });
  //     const url = window.URL.createObjectURL(file);

  //     var link = document.createElement('a');
  //     link.href = url;
  //     link.download = this.objClassCode;

  //     link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

  //     setTimeout(() => {
  //       window.URL.revokeObjectURL(url);
  //       link.remove();
  //     }, 100)
  //   }, error => {
  //     this.toast.error(error.message);
  //   });
  // }

  getTitleSelectTitleStatictis(selectionCriterionCode) {
    let title = 'statistic-select-criterion';

    if (!this.listCriterion || !this.listCriterion?.length) return title;

    if (selectionCriterionCode) {
      const result = this.listCriterion.find(element => element.code === selectionCriterionCode);
      title = result?.name;
    } else {
      title = this.listCriterion[0]?.name;
    }

    return title;
  }

  saveExcel() {
    this.reported.getDataTableExcel(this.selectionCriterionCode.toString(), 2022, this.statistic.statisticType).subscribe(res => {
      var file = new File([res], 'excel.xlsx', { type: res.type });
      const url = window.URL.createObjectURL(file);

      var link = document.createElement('a');
      link.href = url;
      link.download = this.objClassCode;

      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        link.remove();
      }, 100)
    }, error => {
      this.toast.error(error.message);
    });
  }
}




