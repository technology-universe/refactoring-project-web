import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { SampleSaveModalComponent } from '../sample-save-modal/sample-save-modal.component';
import { ViewSampleComponent } from '../view-sample/view-sample.component';
import { ManagementFileReport } from '../../shared/sharemodles/models';

@Component({
  selector: 'sample-detail',
  templateUrl: './sample-detail.component.html',
  styleUrls: ['./sample-detail.component.scss']
})
export class SampleDetailComponent implements OnInit {
  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];
  groupedData: { [key: string]: ManagementFileReport[] } = {};
  expandedGroups: { [key: string]: boolean } = {};
  hasGroupedData: boolean = false;
  boolen = false;
  objectData = ["name","decription"];
  page: number = 1;
  pageSize: number = 10;
  collectionSize: number;
  size = 'lg';
  src: any;
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";
  typeCode: string = 'EGOV';


  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(SampleSaveModalComponent) saveModal;
  @ViewChild(ViewSampleComponent) ViewSampleModal;


  constructor(
    private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    private authService: AuthService,
    public translate: TranslateService,

  ) { }

  public ngOnInit() {
    this.getListSample(this.typeCode);

  }
  openModal(code, name, requiredColumn) {
    this.saveModal.open(code, name, requiredColumn);
  }
  initializeExpandedGroups() {
    Object.keys(this.groupedData).forEach(key => {
      this.expandedGroups[key] = false; 
    });
  }

  toggleGroup(baseName: string) {
    this.expandedGroups[baseName] = !this.expandedGroups[baseName];
  }
  getListSample(typeCode: string) {
    this.reported.getListSample(typeCode).subscribe((res: ApiReturnModel) => {
      if (res.code == 0) {
        this.allDataTable = res.data;
        this.dataTableFilter = res.data;
        this.groupedData = this.allDataTable.reduce((acc, current) => {
          const baseName = current.baseName;
          if (!acc[baseName]) {
            acc[baseName] = [];
          }
          acc[baseName].push(current);
          return acc;
        }, {});
        this.hasGroupedData = Object.keys(this.groupedData).length > 0;
        this.collectionSize = Object.values(this.groupedData).reduce((sum, group) => sum + group.length, 0);
        this.initializeExpandedGroups();
        this.changePage();
      }
      else {
        if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  detailSample(data) {
    this.ViewSampleModal.open(data);
  }
  changePage() {
    this.collectionSize = this.dataTableFilter.length;
    this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }

  search(event) {
    this.page = 1;
    let a = decodeURI(event.search_string);
    let sear = a.trim().toLowerCase();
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
  handleChangeTab($event) {
    this.page = 1;
    this.typeCode = $event.nextId;
    this.getListSample(this.typeCode);
}
}
