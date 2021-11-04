import { Component, OnInit } from '@angular/core';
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

  show: boolean = false;

  scrollbarConfig: PerfectScrollbarConfigInterface = {suppressScrollX: false };

  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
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
}
