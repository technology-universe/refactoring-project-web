import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../../shared/services/report.service';
import * as XLSX from 'xlsx';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-tabs-record-license',
  templateUrl: './tabs-record-license.component.html',
  styleUrls: ['./tabs-record-license.component.scss']
})
export class TabsRecordLicenseComponent implements OnInit {
  page: number = 1;
  pageSize: number = 5;
  collectionSize = 0; 
  itemClicked: number = -1;

  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  objectData = [];
  newData = [];
  titleStatictis = [];
  cri = [];
  type: string;
  static: any;
  layerFields: LayerFieldsModel[] = [];
  show: boolean = true;
  title: string;
  searchKey: string;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @Input()
  get dataRecord(): any { return this._dataRecord; }
  set dataRecord(dataRecord: any) {
    if (dataRecord != null) {
      // debugger
      this.show = true;
      this.cri = dataRecord.cri;
      this.type = dataRecord.type;
      this.static = dataRecord.static;
      this.title = dataRecord.title;
      this.genderDataHeader(this.cri, dataRecord.count);
      if (dataRecord.type == 'GP') {
        this.getLayerFields("PBCertificate", "");
        // this.selectItem(dataRecord.cri[0],0);
      }
      if (dataRecord.type == 'HS') {
        this.getLayerFields("PBDocument", "");
        // this.selectItem(dataRecord.cri[0],0);

      }
    }
    if (dataRecord == null) {
      this.show = false;
      this.dataTable = [];
      // this.allDataTable = [];
      this.dataTableFilter = [];
      this.objectData = [];
      this.newData = [];
      this.titleStatictis = [];
    }
  }
  private _dataRecord = null;

  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
    private authService: AuthService,
    private layerListService: LayerListService,
    public translate: TranslateService,

  ) { }

  ngOnInit(): void {
  }
  // onModelChangeForm(event){
  //   console.log(this.searchKey);
  // }
  onModelChangeForm(event) {
    let a = event;
    let sear = a.trim().toLowerCase();
    if (a == '') {
      this.dataTableFilter = this.newData;
    }
    else {
      this.dataTableFilter = this.newData.filter(x => {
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
    }
    this.changePage();
  }
  changePage() {
    this.collectionSize = this.dataTableFilter.length;
    this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }
  genderDataHeader(cri, data) {
    // debugger
    for (let i = 0; i < data.length; i++) {
      let item = cri.filter(item => item.code === data[i].code);
      if (item.length > 0) {
        data[i].name = item[0].name;
      }
    }
    this.titleStatictis = data;
    // console.log(data)
  }
  selectItem(item, id) {
    this.page = 1;
    // debugger
    this.itemClicked = -1;
    if (this.type == 'GP') {
      this.getdataPBCert(item);
      if (this.itemClicked === id) { this.itemClicked = -1; }
      else { this.itemClicked = id; }
    }
    if (this.type == 'HS') {
      this.getdataPBDoc(item);
      if (this.itemClicked === id) { this.itemClicked = -1; }
      else { this.itemClicked = id; }
    }
  }
  async getdataPBCert(item) {
    let url = await this.statistictService.checkDataCallApiRecordPBCert(this.static, item.code);
    // console.log(url)
    try {
      this.statistictService.createStatisticPBCertRecord("code", "asc", "", url).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allDataTable = result.data;
          // console.log(this.allDataTable);
          this.getData();

          return

        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  async getdataPBDoc(item) {
    // debugger
    let url = await this.statistictService.checkDataCallApiRecordPBDoc(this.static, item.code);
    try {
      this.statistictService.createStatisticPBDocRecord("code", "asc", "", url).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allDataTable = result.data;
          this.getData();

          return
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  getLayerFields(layerCode, layerSubCode) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          this.selectItem(this.titleStatictis[0], 0);

          // console.log(this.layerFields)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getData() {
    this.newData = [];
    this.dataTableFilter = [];
    this.objectData=[];
    if (this.allDataTable.length > 0) {
      // this.objectData = Object.keys(this.allDataTable[0]);
      const valueToRemove = ["shape", "objectId", "status", "id"];
      const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate","ReceivedDate","ReturnedDate"]
      for (let a = 0; a < valueToRemove.length; a++) {
        this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
      }
      this.layerFields.forEach(item => this.objectData.push(item.name))
      for (let i = 0; i < this.allDataTable.length; i++) {
        // let _data=[];
        let objectData = Object.keys(this.allDataTable[i]);
        let _dataDetail = {}
        for (let key of objectData) {
          // debugger

          let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this.allDataTable[i][key];
          // key= b[0].name;
          let a = dateFormat.filter(item => item.toLowerCase() == key.toLowerCase())
          if (a.length > 0) {
            this.allDataTable[i][key] = this.FormatDateToDDMMYYY(this.allDataTable[i][key])
          }
          // if (this.allDataTable[i][key] == '') this.allDataTable[i][key] = this.translate.instant("global_no-infor");
          if (obj instanceof Object) {
            this.allDataTable[i][key] = obj.name;
          }
          if (b.length == 0) {
            _dataDetail[key] = this.allDataTable[i][key];
          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this.allDataTable[i][key];
          }
          // _dataDetail[b[0].name] = this.allDataTable[i][key]
        }
        this.newData.push(_dataDetail);
      }
      // console.log(this.newData)
      this.dataTableFilter = this.newData;
      // this.objectData = Object.keys(this.dataTableFilter[0]);

    }

    this.changePage();

  }
  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate
  }
  checkTypeExport() {
    if (this.type == 'HS') {
      let url = this.statistictService.checkDataCallApiRecordPBDoc(this.static, "");
      let data = { type: "PBDocument", url: url }
      return data
    }
    if (this.type == 'GP') {
      let url = this.statistictService.checkDataCallApiRecordPBCert(this.static, "");
      let data = { type: "PBCertificate", url: url }
      return data
    }
  }
  async saveExcel() {
    let typeExport = await this.checkTypeExport();
    try {
      this.statistictService.exportExcelPBRecord(typeExport.url, typeExport.type).subscribe(res => {

        var file = new File([res], 'excel.xlsx', { type: res.type });
        const url = window.URL.createObjectURL(file);
        // window.open(url);

        var link = document.createElement('a');
        link.href = url;
        link.download = this.title;

        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));


        setTimeout(() => {
          window.URL.revokeObjectURL(url);
          link.remove();

        }, 100
        )
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  saveExcel1() {

  }
}
