import { Component, ElementRef, OnInit, ViewChild, } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { jsPDF } from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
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
  dataTableFilter = [];
  filterData = [];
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
        console.log(res);
        
        this.allDataTable = [];
        // if (res.data.modelCode == 1 || res.data.modelCode == 2) {
        this.allDataTable = res.data.list;
        this.dataTableFilter = res.data.list;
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
        }

        // }
        this.changePage();

      }

    });

  }

  changePage() {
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
    this.reported.generatePdf("exportTable")
  }
  SaveExcel() {
    this.reported.generateExcel(this.dataTable);
  }
}




