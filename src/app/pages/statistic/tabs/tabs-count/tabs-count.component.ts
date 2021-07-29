import { newArray } from '@angular/compiler/src/util';
import { Component, OnInit } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { KeyObject } from 'crypto';
import { keys } from 'highcharts';
import {jsPDF} from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { jsPdfTable } from '../../shared/sharemodles/font';
import { dataexample, dataexample1, dataExample2, dataExample3, dataTable, dataTable1 } from '../../shared/sharemodles/models';

@Component({
  selector: 'stats-tabs-count',
  templateUrl: './tabs-count.component.html',
  styleUrls: ['./tabs-count.component.scss']
})
export class TabsCountComponent implements OnInit {
  dataTable = [];
  dataTableParent = [];
  allDataTable = [];
  colCriterionName = [];
  rowCriterion: any[];
  colCriterion: number;
  // dataExample = dataExample3;
  objectData = "";
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";


  constructor(private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService
  ) {

  }


  public ngOnInit() {

    this.reported.dataTableOb.subscribe((res: any) => {
      if (res != '') {
        this.allDataTable = [];
        if (res.data.modelCode == 1 ) {
          this.allDataTable = res.data.statistical;
          this.dataTables(this.allDataTable);
        }
        if (res.data.modelCode == 2 ) {
          this.allDataTable = res.data.statistical[0].child;
          this.dataTables(this.allDataTable);
        }

      }


      // this.allDataTable = this.dataExample.data.statistical;
      // console.log(this.allDataTable);
      // this.dataTables(this.allDataTable);


      // if (res != '') {
      //   this.dataTable = this.dataExample.dataChart;
      //   if (this.dataTable.length == 1) {
      //   }
      //   else {
      //     this.dataTableParent = this.dataExample.dataChart[0].dataLocal;
      //     this.colCriterion = this.dataExample.dataChart[0].dataLocal[0].criterion.length;
      //     this.rowCriterion = this.dataExample.dataChart[0].dataLocal[0].criterion
      //     for (let i = 0; i < this.colCriterion; i++){
      //       this.keyCol.push(this.dataTableParent[0].criterion[i].nameCriterion);
      //     }
      //     console.log(this.keyCol)

      //     this.colCriterionName = this.dataExample.dataChart[0].dataLocal[0].criterion
      //     this.objectData = Object.keys(this.colCriterionName[0]);
      //     this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
      //   }

      // }

    });
    

  }
  dataTables(data) {
    // this.objectData = data[0].type
    // console.log(this.objectData)
    this.objectData = Basic.lowercaseFirstLetter(data[0].type);
  }
  // changePage() {
  //   this.dataTable = this.allDataTable.map((user, i) => ({ id: i + 1, ...user }))
  //   .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  // }


  search($event) {

  }
  // getListRecord(searchKey) {
  //   try {
  //     this.reported.getListDataStatistic(searchKey).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       // bug
  //       result.code = 0;
  //       if (result.code == 0) {
  //         // this.dataTable = result.data;
  //         this.allDataTable = this.dataExample.data.list;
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
  // loadData(page: number, sort: string, sortBy: string, searchKey: string) {
  //   try {
  //     this.reported.getListPagingStaticList(page, sort, sortBy, searchKey).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       //bug
  //       result.code = 0;
  //       if (result.code == 0) {
  //         this.changeUrl();
  //         this.getListRecord(searchKey);
  //         if (result.data) {
  //           // this.dataTable = result.data;
  //           this.dataTable = this.dataExample.data.list;
  //         }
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
  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    }, {
      key: "sort",
      value: this.sort
    }, {
      key: "sortBy",
      value: this.sortBy
    }, {
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }
  savePDF() {
    this.reported.generatePdf("exportTableCount");
  }
  saveExcel(){
    this.reported.generateExcel(this.dataTable)
  }
  RowSelected(e) {
    console.log(e)
  }
}
