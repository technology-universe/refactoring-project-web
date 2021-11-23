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
  // dataExample = dataExample3;

  boolen = false;
  objectData = ["name","decription"];
  page: number = 1;
  pageSize: number = 7;
  collectionSize: number;
  size = 'lg';
  src: any;
  // search
  searchKey: string = "";
  // sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  scrollbarBody: PerfectScrollbarConfigInterface = {};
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
    this.getListSample();

    // this.changePage();


  }
  openModal(code, name) {
    this.saveModal.open(code, name);
  }
  getListSample() {
    try {
      this.reported.getListSample().subscribe((res: ApiReturnModel) => {
        if (res.code == 0) {
          this.allDataTable = res.data;
          this.dataTableFilter = res.data;
          // this.collectionSize = this.allDataTable.length;
          this.changePage();
        }
        else {
          if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    }
    catch (error) {
      this.toast.error(error.statusText);
    }
  }
  viewModalSample(id) {
    // this.ViewSampleModal.open(id);
  }
  saveModalSample(e) {
    try {
      this.reported.getReportSample(e).subscribe(res => {
        var file = new File([res], e.fileName, { type: res.type });
        const url = window.URL.createObjectURL(file);
        // window.open(url);

        var link = document.createElement('a');
        link.href = url;
        link.download = e.fileName;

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
  detailSample(id,name) {
    this.ViewSampleModal.open(id,name);
  }
  changePage() {
    this.collectionSize = this.dataTableFilter.length;
    this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }

  search(event) {
    let a = event.search_string;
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
        // let nameLower = x.name.toLowerCase();
        // if (nameLower.includes(sear)) {
        //   return x
        // }
      });
      this.dataTableFilter = this.filterData;
    }
    this.changePage();
  }
}
