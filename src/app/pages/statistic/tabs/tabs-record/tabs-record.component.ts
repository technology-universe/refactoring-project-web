import { Component, ElementRef, Input, OnInit, ViewChild, } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';

import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { getAllJSDocTags } from 'typescript';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { data } from 'jquery';
import { TranslateService } from '@ngx-translate/core';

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

  // dataExample = dataExample3;
  show: boolean = false;


  page: number = 1;
  pageSize: number = 6;
  collectionSize = 0;
  ///
  objClassCode: string;
  objClassSubCode: string = '';
  url: string;
  // search
  // sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  newData = [];

  layerFields: LayerFieldsModel[];
  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  searchKey: string;

  @Input()
  get statistic(): any { return this._statistic; }
  set statistic(data: any) {
    // debugger
    if (data != null) {
      this.newData = [];
      this.url = this.reported.checkDataCallApiRecord(data);
      this.objClassCode = data.objClassCode;
      this.objClassSubCode = '';
      let subCode='';
      if (data.objClassSubCode != null) {
        this.objClassSubCode = `/${data.objClassSubCode}`;
        subCode = data.objClassSubCode;
      }
      try {
        this.reported.getDataTable(data.objClassCode, this.objClassSubCode, "code", "asc", "", this.url).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            // console.log(result.data);
            this.page=1;
            this.allDataTable = [];
            // if (res.data.modelCode == 1 || res.data.modelCode == 2) {
            this.allDataTable = result.data;
            this.dataTableFilter = result.data;
            this.getLayerFields(data.objClassCode, subCode);
            this.show = true;
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          if(error.statusText && error.statusText =="Unknown Error"){
            this.toast.error(this.translate.instant("globle_system_error"))
          }
          else this.toast.error(error.statusText);
          
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
    if (data == null) {
      this.dataTable = [];
      this.allDataTable = [];
      this.dataTableFilter = [];
      this.filterData = [];
      this.objectData = [];
      this.newData = [];
      this.show = false;
    }
  }
  private _statistic: any = null;

  constructor(private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    public authService: AuthService,
    private layerListService: LayerListService,
    public translate: TranslateService,

  ) {

  }


  public ngOnInit() {
    // this.reported.dataTableOb.subscribe((result: any) => {
    //   if (result == 'change') {
    //     this.dataTable = [];
    //     this.allDataTable = [];
    //     this.dataTableFilter = [];
    //     this.filterData = [];
    //     this.objectData = [];
    //     this.newData = [];
    //     this.show = false;
    //   }
    // })

    // this.reported.statisticOb.subscribe((res: any) => {
    //   if (res != '') {
    //     this.url = this.reported.checkDataCallApiRecord(res);
    //     this.objClassCode = res.objClassCode;
    //     this.objClassSubCode = '';
    //     if (res.objClassSubCode != null) { this.objClassSubCode = `/${res.objClassSubCode}` }
    //     try {
    //       this.reported.getDataTable(res.objClassCode, this.objClassSubCode, "code", "asc", "", this.url).subscribe(rs => {
    //         let result = rs as ApiReturnModel;
    //         if (result.code == 0) {
    //           this.allDataTable = [];
    //           this.allDataTable = result.data;
    //           this.dataTableFilter = result.data;
    //           this.getLayerFields(res.objClassCode, this.objClassSubCode);
    //           this.show = true;
    //         } else {
    //           if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //         }
    //       }, error => {
    //         this.toast.error(error.statusText);
    //       })
    //     } catch (error) {
    //       this.toast.error(error.statusText);
    //     }

    //   }
    // })

    // this.reported.dataTableOb.subscribe((res: any) => {
    //   if (res != '') {
    //     console.log(res);

    //     this.allDataTable = [];
    //     // if (res.data.modelCode == 1 || res.data.modelCode == 2) {
    //     this.allDataTable = res.data.list;
    //     this.dataTableFilter = res.data.list;
    //     if (this.allDataTable.length > 0) {
    //       this.collectionSize = this.allDataTable.length;
    //       this.objectData = Object.keys(this.allDataTable[0]);
    //       const valueToRemove = ["shape", "objectId"];

    //       for (let a = 0; a < valueToRemove.length; a++) {
    //         this.objectData = this.objectData.filter(item => item !== valueToRemove[a]);
    //         // console.log(this.objectData)
    //       }
    //       for (let i = 0; i < this.allDataTable.length; i++) {
    //         for (let key of this.objectData) {
    //           const obj = this.allDataTable[i][key];
    //           // console.log(obj);
    //           if (obj instanceof Object) {
    //             this.allDataTable[i][key] = obj.name;
    //             // console.log(this.allDataTable[i][key]);
    //           }
    //         }
    //       }
    //     }

    //     // }
    //     this.changePage();

    //   }

    // });

  }
  getLayerFields(layerCode, layerSubCode) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          // console.log(this.layerFields);
          this.getData()
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }


  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let checkDate = / /.test(date);
    if(date == undefined) return newDate = 'Không có thông tin'

    if(checkDate){
      let spliTime = date.split(" ");
      let arr = spliTime[0].split("-");
      newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    }
    else{
      let arr = date.split("-");
      newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    }
    return newDate
  }
  getData() {
    // console.log(data)
    // this.allDataTable = [];
    // if (res.data.modelCode == 1 || res.data.modelCode == 2) {
    // this.allDataTable = data;
    // this.dataTableFilter = data;

    if (this.allDataTable.length > 0) {
      // this.collectionSize = this.allDataTable.length;
      this.objectData = Object.keys(this.allDataTable[0]);
      const valueToRemove = ["shape", "objectId", "status", "id"];
      const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate","time","endingDate","startingDate","startingDate","year"]
      for (let a = 0; a < valueToRemove.length; a++) {
        this.objectData = this.objectData.filter(item => item !== valueToRemove[a]);
      }
      for (let i = 0; i < this.allDataTable.length; i++) {
        // let _data=[];
        let _dataDetail = {}
        for (let key of this.objectData) {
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
          
          if (b.length == 0) {
            _dataDetail[key] = this.allDataTable[i][key];

          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this.allDataTable[i][key];

          }
        }
        this.newData.push(_dataDetail);
      }
      // console.log(this.newData)
      this.dataTableFilter = this.newData;
      this.objectData = Object.keys(this.dataTableFilter[0]);
    }

    this.changePage();

  }
  changePage() {
    this.collectionSize = this.dataTableFilter.length;
    this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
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
    this.changePage();
  }


  SavePDF() {
    this.reported.generatePdf("exportTable");
    // this.reported.generateExcel(this.allDataTable);

  }
  saveExcel() {
    try {
      this.reported.getDataExcel(this.objClassCode, this.objClassSubCode, "code", "asc", "", this.url).subscribe(res => {
        var file = new File([res], 'excel.xlsx', { type: res.type });
        const url = window.URL.createObjectURL(file);
        // window.open(url);

        var link = document.createElement('a');
        link.href = url;
        link.download = this.objClassCode;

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

}




