import { Component, ElementRef, OnInit, ViewChild, } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { jsPDF } from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { dataexample, dataTable } from '../../shared/sharemodles/models';
import autoTable from 'jspdf-autotable'
import { jsPdfTable } from '../../shared/sharemodles/font';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-tabs-record',
  templateUrl: './tabs-record.component.html',
  styleUrls: ['./tabs-record.component.scss']
})

export class TabsRecordComponent implements OnInit {
  @ViewChild('exportTable') exportTable: ElementRef;
  dataTable = [];
  allDataTable = [];

  dataExample: dataTable = dataexample;

  boolen = false;
  objectData = [];
  page: number = 1;
  pageSize: number = 10;
  // search
  searchKey: string = "";
  // sort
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
        this.dataTable = this.dataExample.data;
        this.objectData = Object.keys(this.dataTable[0]);
        this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
      }

    });

  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }


  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }
  getListRecord(searchKey) {
    try {
      this.reported.getListStatistic(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        //  bug
        result.code = 0;
        if (result.code == 0) {
          this.dataTable = result.data;
          this.allDataTable = this.dataExample.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  loadData(page: number, sort: string, sortBy: string, searchKey: string) {
    try {
      this.reported.getListPagingStaticList(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        // bug
        result.code = 0;
        if (result.code == 0) {
          this.changeUrl();
          this.getListRecord(searchKey);
          if (result.data) {
            this.dataTable = result.data;
            this.dataTable = this.dataExample.data;
          }
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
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

  SavePDF() {

    jsPdfTable.openSanFont();
    jsPdfTable.openSanBold();

    const doc = new jsPDF();

    doc.setFont('Open-Sans-Regular', 'normal',);

    doc.setFontSize(20);
    doc.text(`Hello Thái Dúi
    xuns
    đấ 
    
    kakaka
    áđâs ${this.sortBy} `, 10, 10);

    autoTable(doc, { html: '#exportTable', styles: { font: 'Open-Sans-Regular', }, headStyles: { font: 'Roboto-Bold', fontSize: 12, valign: "middle", halign: 'center' }, theme: "grid", startY: 80 });

    doc.save('table.pdf')
  }
  SaveExcel() {
    this.reported.generateExcel(this.dataTable);
  }
}




