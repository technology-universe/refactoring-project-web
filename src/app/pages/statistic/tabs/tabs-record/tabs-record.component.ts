import { Component, ElementRef, OnInit, ViewChild, } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { jsPDF } from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { dataexample, dataexample1, dataExample2, dataExample3, dataTable } from '../../shared/sharemodles/models';
import autoTable from 'jspdf-autotable'
import { jsPdfTable } from '../../shared/sharemodles/font';
import * as XLSX from 'xlsx';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'stats-tabs-record',
  templateUrl: './tabs-record.component.html',
  styleUrls: ['./tabs-record.component.scss']
})

export class TabsRecordComponent implements OnInit {
  dataTable = [];
  allDataTable = [];

  // dataExample = dataExample3;

  boolen = false;
  objectData = [];
  page: number = 1;
  pageSize: number = 5;
  collectionSize = 0;

  // search
  searchKey: string = "";
  // sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService
  ) {

  }


  public ngOnInit() {
    this.reported.dataTableOb.subscribe((res: any) => {
      if (res != '') {
        this.allDataTable = [];
        if (res.data.modelCode == 1 || res.data.modelCode == 2) {
          this.allDataTable = res.data.list;
          if (this.allDataTable.length > 0) {
            this.collectionSize = this.allDataTable.length;
            this.objectData = Object.keys(this.allDataTable[0]);
            const valueToRemove = ["shape", "objectId"];

            for (let a = 0; a < valueToRemove.length; a++) {
              this.objectData = this.objectData.filter(item => item !== valueToRemove[a]);
              // console.log(this.objectData)
            }
            for (let i = 0; i < this.allDataTable.length; i++) {
              for (let key of this.objectData) {
                const obj = this.allDataTable[i][key];
                // console.log(obj);
                if (obj instanceof Object) {
                  this.allDataTable[i][key] = obj.name;
                  // console.log(this.allDataTable[i][key]);
                }
              }
            }
            this.changePage();
          }

        }

      }

    });

  }

  changePage() {
    this.dataTable = this.allDataTable.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }


  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    // this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }
  // getListRecord(searchKey) {
  //   try {
  //     this.reported.getListDataStatistic(searchKey).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       //  bug
  //       result.code = 0;
  //       if (result.code == 0) {
  //         this.dataTable = result.data;
  //         this.allDataTable = this.dataExample.data;
  //       } else {
  //         this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

  // changeUrl() {
  //   let currentUrl = window.location.pathname;
  //   let data = [{
  //     key: "page",
  //     value: this.page
  //   }, {
  //     key: "sort",
  //     value: this.sort
  //   }, {
  //     key: "sortBy",
  //     value: this.sortBy
  //   }, {
  //     key: "searchKey",
  //     value: this.searchKey
  //   }] as ChangeURLModel[];
  //   this.basicService.replaceUrlParams(currentUrl, data);
  // }

  SavePDF() {
    this.reported.generatePdf("exportTable")
  }
  SaveExcel() {
    this.reported.generateExcel(this.dataTable);
  }
}




