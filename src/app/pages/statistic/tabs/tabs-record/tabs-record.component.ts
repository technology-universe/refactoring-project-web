import { Component, Input, OnInit } from '@angular/core';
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

@Component({
  selector: 'stats-tabs-record',
  templateUrl: './tabs-record.component.html',
  styleUrls: ['./tabs-record.component.scss']
})

export class TabsRecordComponent implements OnInit {
  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];
  objectData = [];

  show: boolean = false;


  page: number = 1;
  pageSize: number = 5;
  collectionSize = 0;

  objClassCode: string;
  objClassSubCode: string = '';
  url: string;
  sort: string = "desc";
  sortBy: string = "createdAt";

  newData = [];

  layerFields: LayerFieldsModel[];
  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  searchKey: string;
  subCode: string;
  isShowSelectbox: boolean = false
  listCriterion: listCri[];
  criterionUrl: string;
  selectionCriterionCode: string = 'null';
  nameCri: string;
  urlCri: string;
  countRecord: string = '';

  @Input()
  get statistic(): any { return this._statistic; }
  set statistic(data: any) {
    if (data != null) {
      this.isShowSelectbox = false;

      if (data.criteriaCode) {
        this.isShowSelectbox = true;
        this.selectionCriterionCode = 'null'
      }

      this.url = this.reported.checkDataCallApiRecord(data);
      this.objClassCode = data.objClassCode;
      this.objClassSubCode = '';
      this.subCode = '';
      if (data.objClassSubCode != null) {
        this.objClassSubCode = `/${data.objClassSubCode}`;
        this.subCode = data.objClassSubCode;
      }
      this.getDataRecord("")
    }
    if (data == null) {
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
    }
  }
  private _statistic: any = null;


  @Input()
  get cri(): any { return this._crivalue }
  set cri(criValue) {
    if (criValue != null) {
      this.isShowSelectbox = true;
      this.nameCri = criValue.name
      if (criValue.code.toLowerCase() == 'status') {
        this.criterionUrl = criValue.code + 'codes'

      }
      else {
        this.criterionUrl = criValue.code + 'code'

      }
      this.listCriterion = criValue.values
    }
  }

  private _crivalue: any = null;

  constructor(private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    public authService: AuthService,
    private layerListService: LayerListService,
    public translate: TranslateService,

  ) {

  }

  public ngOnInit() {

  }

  getDataRecord(criUrl) {
    this.newData = [];
    this.objectData = [];
    this.reported.getDataTable(this.objClassCode, this.objClassSubCode, "code", "asc", "", this.url, criUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.countRecord = result.data.length.toString();
      }
    });
    this.reported.getDataTableListPaging(this.objClassCode, this.objClassSubCode, this.page, this.pageSize, "code", "asc", "", this.url, criUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.allDataTable = result.data.content;
        this.dataTableFilter = result.data.content;
        this.dataTable = this.allDataTable;
        this.collectionSize = result.data.totalElements;
        this.getLayerFields(this.objClassCode, this.subCode);
        this.show = true;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      if (error.statusText && error.statusText == "Unknown Error") {
        this.toast.error(this.translate.instant("globle_system_error"))
      }
      else this.toast.error(error.statusText);

    })

  }
  getLayerFields(layerCode, layerSubCode) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.layerFields = result.data as LayerFieldsModel[];
        this.getData()
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }


  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let checkDate = / /.test(date);
    if (date == undefined) return newDate = 'Không có thông tin'

    if (checkDate) {
      let spliTime = date.split(" ");
      let dateArrays = spliTime[0].split("-");
      newDate = dateArrays.join("-");
    }
    else {
      let dateArrays = date.split("-");
      newDate = dateArrays.join("-");
    }
    return newDate
  }
  getData() {
    this.objectData = [];
    if (this.allDataTable.length > 0) {
      const valueToRemove = ["shape", "objectId", "status", "id"];
      const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate", "time", "endingDate", "startingDate", "startingDate", "year"]
      for (let a = 0; a < valueToRemove.length; a++) {
        this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
      }
      this.layerFields.forEach(item => {
        const newItem = { ...item };
        newItem.code = Basic.lowercaseFirstLetter(newItem.code);

        if (this.objClassCode === 'CleanerProdEnt' && newItem.code?.toLowerCase() === 'evaluationtype') return;

        this.objectData.push(newItem);

        if (this.objClassCode === 'CleanerProdEnt' && newItem.code?.toLowerCase() === 'time') {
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
        let _dataDetail = {}
        for (let key of objectData) {
          let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this.allDataTable[i][key]; // { type: string, data: any}
          let a = dateFormat.filter(item => item == key)
          if (a.length > 0) {
            this.allDataTable[i][key] = this.FormatDateToDDMMYYY(this.allDataTable[i][key])
          }
          if (obj instanceof Object) {
            if (obj?.code !== 'OVERALL' && obj?.code !== 'QUICK') {
              let valueTable = (obj.name) ? obj.name : { type: "array", data: obj };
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

  // NOTE: fix config when merge "dev_hung" to "dev"
  changePage($event) {
    // this.collectionSize = this.dataTableFilter.length;
    // this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
    //   .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
    this.page = $event as number;
    this.getDataRecord(this.urlCri);
  }

  onModelChangeForm(event) {
    let a = event;
    let sear = a.trim().toLowerCase();
    if (a == '') {
      this.dataTableFilter = this.newData;
    }
    else {
      this.filterData = this.newData.filter(x => {
        let row = x;
        for (let key of this.objectData) {
          let cell = row[key];
          if (cell != null) {
            let cell = row[key].toString().toLowerCase()
            if (cell.includes(sear)) {
              return row
            }
          }
        }
      });
      this.dataTableFilter = this.filterData;
    }
    // this.changePage();
  }


  SavePDF() {
    this.reported.generatePdf("exportTable");
  }
  saveExcel() {
    this.reported.getDataExcel(this.objClassCode, this.objClassSubCode, "code", "asc", "", this.url, this.urlCri).subscribe(res => {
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

  onChangeCriterion(e) {
    let criterionCode = e.target.value
    this.page = 1;
    this.urlCri = criterionCode != 'null' ? `&${this.criterionUrl}=${criterionCode}` : "";
    this.getDataRecord(this.urlCri);
  }

  getTitleSelectTitleStatictis(selectionCriterionCode) {
    const title = this.listCriterion.find(element => element.code === selectionCriterionCode)?.name || 'statistic-select-criterion';
    return title;
  }

  onSelectTitleStatictis(event) {
    this.selectionCriterionCode = event?.data?.code;

    const criterionCode = this.selectionCriterionCode
    this.page = 1;
    this.urlCri = criterionCode != 'null' ? `&${this.criterionUrl}=${criterionCode}` : "";
    this.getDataRecord(this.urlCri);
  }
}




