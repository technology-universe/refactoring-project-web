import { newArray } from '@angular/compiler/src/util';
import { Component, OnInit } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { KeyObject } from 'crypto';
import { keys } from 'highcharts';
import { jsPDF } from 'jspdf';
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
  filterData = [];
  dataTableFilter = [];
  dataTableParent = [];
  dataTableChild = [];
  allDataTable = [];
  colCriterionName = [];
  dataTime = [];
  rowCriterion: any[];
  colCriterion: number;
  modelCode: number;
  rowClicked;
  itemClicked;
  title: string;
  objectData = "";
  objectDataChild = "";
  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  titleStatictis = [];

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
        this.dataTableParent = [];
        this.dataTableChild = [];
        if (res.data.modelCode == 1) {
          this.modelCode = 1;
          this.allDataTable = res.data.statistical;
          this.objectData = Basic.lowercaseFirstLetter(res.data.statistical[0].type);
        }
        if (res.data.modelCode == 2) {
          this.modelCode = 2;
          this.generateData2(res.data.statistical);
          this.objectData = Basic.lowercaseFirstLetter(res.data.statistical[0].type);

        }
        if (res.data.modelCode == 3) {
          this.modelCode = 3;
          this.titleStatictis = res.data.statistical;

          this.generateData3(res.data.statistical);
          this.objectData = Basic.lowercaseFirstLetter(res.data.statistical[0].child[0].type);
        }
        if (res.data.modelCode == 4) {
          this.modelCode = 4;
          this.titleStatictis = res.data.statistical;

          this.generateData4(res.data.statistical);
          this.title = res.data.statistical[0].child[0].value;
          this.objectData = Basic.lowercaseFirstLetter(res.data.statistical[0].child[0].child[0].type);
        }
      }
    });
  }
  generateData4(data) {
    // this.titleStatictis = data;
    console.log(data[0])
    this.selectItem(data[0], 0);
  }
  generateData3(data) {
    this.selectItem(data[0], 0);
    // this.generateData2(data[0].child)
  }
  selectItem(data, idx) {
    // debugger
    this.itemClicked = -1;
    if (this.modelCode == 3) {
      console.log(data)
      if (this.itemClicked === idx) {this.itemClicked = -1;}
      else {this.itemClicked = idx;}
      this.generateData2(data.child)

    }
    if (this.modelCode == 4) {
      console.log(data)
      if (this.itemClicked === idx) {this.itemClicked = -1;}
      else {this.itemClicked = idx;}
      this.generateData2(data.child[0].child)

    }

  }
  generateData2(data) {
    console.log(data.length)
    if (data.length > 0) {
      for (let i = 0; i < data.length; i++) {
        this.dataTableParent = data;
      }
    }
    this.RowSelected(data[0], 0)
  }

  // changePage() {
  //   this.dataTable = this.allDataTable.map((user, i) => ({ id: i + 1, ...user }))
  //   .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  // }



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
  saveExcel() {
    this.reported.generateExcel(this.dataTable)
  }
  RowSelected(e, idx) {
    console.log(e)
    this.rowClicked = -1;
    if (this.rowClicked === idx) this.rowClicked = -1;
    else this.rowClicked = idx;
    this.dataTableChild = e.child;
    this.objectDataChild = Basic.lowercaseFirstLetter(e.child[0].type);

  }
  // search(event) {
  //   let a = event.search_string;
  //   let sear = a.trim().toLowerCase();
  //   console.log(a);
  //   if (a == '') {
  //     this.dataTableFilter = this.allDataTable;

  //   }
  //   else {
  //     this.filterData = this.allDataTable.filter(x => {
  //       let row = x;
  //       for (let key of this.objectData) {
  //         let cell = row[key];
  //         if (cell != null) {
  //           let cell = row[key].toString().toLowerCase()
  //           if (cell.includes(sear)) {
  //             return row
  //           }
  //         }
  //       }
  //     });
  //     this.dataTableFilter = this.filterData;
  //   }
  // }
}
