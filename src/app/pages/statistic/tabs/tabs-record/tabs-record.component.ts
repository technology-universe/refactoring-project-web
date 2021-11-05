import { Component, ElementRef, OnInit, ViewChild, } from '@angular/core';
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

  newData=[];

  layerFields: LayerFieldsModel[];
  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    public authService: AuthService,
    private layerListService: LayerListService
  ) {

  }


  public ngOnInit() {
    this.reported.dataTableOb.subscribe((result: any) => {
      if (result == 'change') {
        this.dataTable = [];
        this.allDataTable = [];
        this.dataTableFilter = [];
        this.filterData = [];
        this.objectData = [];
        this.newData=[];
        this.show = false;
      }
    })
    this.reported.statisticOb.subscribe((res: any) => {
      if (res != '') {
        this.url = this.reported.checkDataCallApiRecord(res);
        this.objClassCode = res.objClassCode;
        this.objClassSubCode = '';
        if (res.objClassSubCode != null) { this.objClassSubCode = `/${res.objClassSubCode}` }
        try {
          this.reported.getDataTable(res.objClassCode, this.objClassSubCode, "code", "asc", "", this.url).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              // console.log(data)
              this.allDataTable = [];
              // if (res.data.modelCode == 1 || res.data.modelCode == 2) {
              this.allDataTable = result.data;
              this.dataTableFilter = result.data;
              this.getLayerFields(res.objClassCode, this.objClassSubCode);
              console.log(result.data)
              this.show = true;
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
    })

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
          this.getData()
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


  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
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
      const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate"]
      for (let a = 0; a < valueToRemove.length; a++) {
        this.objectData = this.objectData.filter(item => item !== valueToRemove[a]);
        // console.log(this.objectData)
      }
      for (let i = 0; i < this.allDataTable.length; i++) {
        // let _data=[];
        let _dataDetail ={}
        for (let key of this.objectData) {
          // debugger
          let b = this.layerFields.filter(item => item.code.toLowerCase()==key.toLowerCase());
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
          
          _dataDetail[b[0].name]=this.allDataTable[i][key]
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

  search(event) {
    let a = event.search_string;
    let sear = a.trim().toLowerCase();
    console.log(a);
    if (a == '') {
      this.dataTableFilter = this.allDataTable;
    }
    else {
      this.filterData = this.allDataTable.filter(x => {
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
        console.log(res)
        var file = new File([res], 'excel.xlsx', { type: res.type });
        const url = window.URL.createObjectURL(file);
        // window.open(url);

        var link = document.createElement('a');
        link.href = url;
        link.download = this.objClassCode;

        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));


        setTimeout(() => {
          // debugger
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




