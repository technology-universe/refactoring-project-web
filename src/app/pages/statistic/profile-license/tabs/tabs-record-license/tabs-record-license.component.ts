import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../../shared/services/report.service';

@Component({
  selector: 'app-tabs-record-license',
  templateUrl: './tabs-record-license.component.html',
  styleUrls: ['./tabs-record-license.component.scss']
})
export class TabsRecordLicenseComponent implements OnInit {
  page: number = 1;
  pageSize: number = 6;
  collectionSize = 0;

  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  objectData = [];
  newData = [];

  layerFields: LayerFieldsModel[];
  show: boolean = false;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @Input()
  get dataRecord(): any { return this._dataRecord; }
  set dataRecord(dataRecord: any) {
    if (dataRecord != null) {
      this.allDataTable =dataRecord.data;
      console.log(this.allDataTable)
      if (dataRecord.type == 'giấy phép') {
        this.getLayerFields("PBCertificate", "")
      }
      if (dataRecord.type == 'hồ sơ') {
        this.getLayerFields("PBDocument", "")
      }
    }
    if (dataRecord == null) {
      this.dataTable = [];
      this.allDataTable = [];
      this.dataTableFilter = [];
      this.objectData = [];
      this.newData = [];
    }
  }
  private _dataRecord = null;

  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
    private authService: AuthService,
    private layerListService: LayerListService

  ) { }

  ngOnInit(): void {
  }
  search(event) {
    let a = event.search_string;
    let sear = a.trim().toLowerCase();
    console.log(a);
    if (a == '') {
      this.dataTableFilter = this.allDataTable;
    }
    else {
      this.dataTableFilter = this.allDataTable.filter(x => {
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
  saveExcel() {

  }
   getLayerFields(layerCode, layerSubCode) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          console.log(this.layerFields)
          this.getData();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getData() {
    if (this.allDataTable.length > 0) {
      debugger
      this.objectData = Object.keys(this.allDataTable[0]);
      const valueToRemove = ["shape", "objectId", "status", "id"];
      const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate"]
      for (let a = 0; a < valueToRemove.length; a++) {
        this.objectData = this.objectData.filter(item => item !== valueToRemove[a]);
      }
      for (let i = 0; i < this.allDataTable.length; i++) {
        // let _data=[];
        let _dataDetail = {}
        for (let key of this.objectData) {
          // debugger
          let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this.allDataTable[i][key];
          // key= b[0].name;
          let a = dateFormat.filter(item => item == key)
          if (a.length > 0) {
            this.allDataTable[i][key] = this.FormatDateToDDMMYYY(this.allDataTable[i][key])
          }
          if (obj instanceof Object) {
            this.allDataTable[i][key] = obj.name;
            // console.log(this.allDataTable[i][key]);
          }
          // let _dataDetail ={
          //   field: b[0].name,
          //   value: this.allDataTable[i][key]
          // }

          _dataDetail[b[0].name] = this.allDataTable[i][key]
        }
        this.newData.push(_dataDetail);
      }
      // console.log(this.newData)
      this.dataTableFilter = this.newData;
      this.objectData = Object.keys(this.dataTableFilter[0]);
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
}
